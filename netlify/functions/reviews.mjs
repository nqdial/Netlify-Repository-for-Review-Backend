import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const store = getStore({ name: "volunteer-reviews", consistency: "strong" });

  // GET: Return all saved reviews so they persist across refreshes
  if (req.method === "GET") {
    const existing = await store.get("all-reviews", { type: "json" });
    return new Response(JSON.stringify(existing || []), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  // POST: Verify the logged-in Netlify Identity user, then save the review
  if (req.method === "POST") {
    const user = context.clientContext?.user;
    if (!user) {
      return new Response(JSON.stringify({ error: "You must be logged in to post a review." }), {
        status: 401,
        headers: { "Content-Type": "application/json" }
      });
    }

    const body = await req.json();
    const opportunity = String(body.opportunity || "").trim().slice(0, 120);
    const comment = String(body.comment || "").trim().slice(0, 600);
    const rating = Number(body.rating);

    if (!opportunity || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return new Response(JSON.stringify({ error: "Invalid review data." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Use display name or email prefix so full email isn't exposed publicly
    const author =
      user.user_metadata?.full_name ||
      (user.email ? user.email.split("@")[0] : "Verified Volunteer");

    const existing = (await store.get("all-reviews", { type: "json" })) || [];
    const newReview = {
      id: Date.now(),
      author,
      opportunity,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };

    const updated = [newReview, ...existing];
    await store.setJSON("all-reviews", updated);

    return new Response(JSON.stringify(updated), {
      status: 201,
      headers: { "Content-Type": "application/json" }
    });
  }

  return new Response("Method Not Allowed", { status: 405 });
};