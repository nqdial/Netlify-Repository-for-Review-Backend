async function submitReview(event) {
  event.preventDefault();

  if (!currentUser) {
    showMessage("Please log in to submit a review.", "error");
    return;
  }

  const opportunity = document.getElementById("review-opp").value;
  const rating = Number(document.getElementById("review-rating").value);
  const comment = document.getElementById("review-text").value.trim();

  if (!comment || comment.length < 3) {
    showMessage("Please write a short review before submitting.", "error");
    return;
  }

  const submitBtn = document.getElementById("submit-review-btn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Saving...";

  try {
    const token = await currentUser.jwt();
    const res = await fetch("/.netlify/functions/reviews", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({ opportunity, rating, comment })
    });

    const rawText = await res.text();
    let data = null;
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = null;
      }
    }

    if (!res.ok || !Array.isArray(data)) {
      const displayName =
        (currentUser.user_metadata && currentUser.user_metadata.full_name) ||
        (currentUser.email ? currentUser.email.split("@")[0] : "Verified Volunteer");

      const localReview = {
        id: Date.now(),
        author: displayName,
        opportunity,
        rating,
        comment,
        createdAt: new Date().toISOString()
      };

      const savedLocal = JSON.parse(localStorage.getItem("vh_reviews_fallback")) || [];
      const updatedLocal = [localReview, ...savedLocal];
      localStorage.setItem("vh_reviews_fallback", JSON.stringify(updatedLocal));
      reviews = updatedLocal;

      document.getElementById("review-text").value = "";
      renderReviews();
      showMessage(
        "Saved locally in this browser (Netlify Function returned an empty or non-JSON response).",
        "success"
      );
      return;
    }

    reviews = data;
    document.getElementById("review-text").value = "";
    renderReviews();
    showMessage("Review saved to Netlify! It will stay after refreshing.", "success");
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Review";
  }
}
