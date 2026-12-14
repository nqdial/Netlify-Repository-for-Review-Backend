const DEFAULT_VOLUNTEERS = [
  { name: "Alex", skill: "Tutoring" },
  { name: "Sam", skill: "Gardening" }
];

const DEFAULT_OPPORTUNITIES = [
  { title: "Library Reading Buddy", skillNeeded: "Tutoring", spots: 3, signedUp: [] },
  { title: "Community Park Cleanup", skillNeeded: "Gardening", spots: 5, signedUp: [] },
  { title: "After-School Math & Science Peer Tutor", skillNeeded: "Tutoring", spots: 6, signedUp: [] },
  { title: "Freshman Orientation Campus Tour Guide", skillNeeded: "Public Speaking", spots: 8, signedUp: [] },
  { title: "Elementary School Book Fair Helper", skillNeeded: "Organization", spots: 5, signedUp: [] },
  { title: "School Library Book Shelving & Inventory", skillNeeded: "Organization", spots: 4, signedUp: [] },
  { title: "STEM Club Robotics Workshop Assistant", skillNeeded: "Technology", spots: 4, signedUp: [] },
  { title: "Senior Citizen Smartphone & Tech Help", skillNeeded: "Technology", spots: 6, signedUp: [] },
  { title: "Bilingual Newsletter Translator", skillNeeded: "Translation", spots: 3, signedUp: [] },
  { title: "High School Theater Set Painting & Stage Crew", skillNeeded: "Art & Design", spots: 7, signedUp: [] },
  { title: "Local Food Bank Box Packing", skillNeeded: "Teamwork", spots: 10, signedUp: [] },
  { title: "Weekend Community Soup Kitchen Server", skillNeeded: "Hospitality", spots: 6, signedUp: [] },
  { title: "Winter Coat & Clothing Drive Sorter", skillNeeded: "Organization", spots: 8, signedUp: [] },
  { title: "Back-to-School Backpack Supply Assembly", skillNeeded: "Teamwork", spots: 10, signedUp: [] },
  { title: "Holiday Toy Drive Gift Wrapper", skillNeeded: "Crafts", spots: 6, signedUp: [] },
  { title: "Neighborhood Canned Food Drive Flyer Runner", skillNeeded: "Outreach", spots: 8, signedUp: [] },
  { title: "Community Garden Planting & Weeding", skillNeeded: "Gardening", spots: 6, signedUp: [] },
  { title: "Local Trail & Creek Litter Pickup", skillNeeded: "Outdoors", spots: 12, signedUp: [] },
  { title: "City Arbor Day Tree Planting", skillNeeded: "Gardening", spots: 10, signedUp: [] },
  { title: "School Campus Recycling & Compost Monitor", skillNeeded: "Sustainability", spots: 4, signedUp: [] },
  { title: "Botanical Garden Mulching & Path Maintenance", skillNeeded: "Gardening", spots: 6, signedUp: [] },
  { title: "Animal Shelter Dog Walker & Kennel Helper", skillNeeded: "Animal Care", spots: 4, signedUp: [] },
  { title: "Pet Adoption Event Setup & Greeter", skillNeeded: "Hospitality", spots: 5, signedUp: [] },
  { title: "Wildlife Rescue Center Supply Prep", skillNeeded: "Animal Care", spots: 3, signedUp: [] },
  { title: "Youth Soccer League Scorekeeper & Line Judge", skillNeeded: "Sports", spots: 4, signedUp: [] },
  { title: "Charity 5K Fun Run Water Station Crew", skillNeeded: "Teamwork", spots: 10, signedUp: [] },
  { title: "Community Center Youth Camp Counselor Aide", skillNeeded: "Childcare", spots: 5, signedUp: [] },
  { title: "Special Olympics Track & Field Event Buddy", skillNeeded: "Mentoring", spots: 8, signedUp: [] },
  { title: "Red Cross Blood Drive Check-In & Snack Table", skillNeeded: "Hospitality", spots: 4, signedUp: [] },
  { title: "Habitat for Humanity ReStore Warehouse Helper", skillNeeded: "Organization", spots: 6, signedUp: [] },
  { title: "Senior Center Bingo & Board Game Host", skillNeeded: "Hospitality", spots: 5, signedUp: [] },
  { title: "Civic Election Poll Worker & Greeter (18+)", skillNeeded: "Civic Service", spots: 4, signedUp: [] }
];

let volunteers = JSON.parse(localStorage.getItem("vh_volunteers")) || structuredClone(DEFAULT_VOLUNTEERS);
let opportunities = JSON.parse(localStorage.getItem("vh_opportunities")) || structuredClone(DEFAULT_OPPORTUNITIES);
let reviews = [];
let currentUser = null;

function saveLocalData() {
  localStorage.setItem("vh_volunteers", JSON.stringify(volunteers));
  localStorage.setItem("vh_opportunities", JSON.stringify(opportunities));
}

function showMessage(text, type) {
  const statusBox = document.getElementById("status-message");
  statusBox.textContent = text;
  statusBox.className = "status " + type;
}

// ==================== PAGE NAVIGATION (HOME / ANALYTICS / REVIEWS) ====================
function switchPage(pageName) {
  document.querySelectorAll(".page-view").forEach(function (el) {
    el.classList.add("hidden");
  });
  document.querySelectorAll(".nav-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.page === pageName);
  });

  document.getElementById("page-" + pageName).classList.remove("hidden");

  if (pageName === "analytics") {
    renderAnalytics();
  } else if (pageName === "reviews") {
    loadReviews();
  }
}

document.querySelectorAll(".nav-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    switchPage(btn.dataset.page);
  });
});

// ==================== NETLIFY IDENTITY (LOG IN / SIGN UP) ====================
function updateAuthUI(user) {
  currentUser = user;
  const loginBtn = document.getElementById("login-btn");
  const logoutBtn = document.getElementById("logout-btn");
  const userBadge = document.getElementById("user-badge");
  const reviewLocked = document.getElementById("review-locked");
  const reviewForm = document.getElementById("review-form");
  const reviewerIdentity = document.getElementById("reviewer-identity");

  if (user) {
    const displayName = (user.user_metadata && user.user_metadata.full_name) || user.email;
    loginBtn.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
    userBadge.textContent = displayName;
    userBadge.classList.remove("hidden");

    reviewLocked.classList.add("hidden");
    reviewForm.classList.remove("hidden");
    reviewerIdentity.textContent = displayName;
  } else {
    loginBtn.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
    userBadge.classList.add("hidden");

    reviewLocked.classList.remove("hidden");
    reviewForm.classList.add("hidden");
  }
}

function openAuthModal() {
  if (window.netlifyIdentity) {
    window.netlifyIdentity.open();
  } else {
    showMessage("Netlify Identity loads once deployed to Netlify.", "error");
  }
}

if (window.netlifyIdentity) {
  window.netlifyIdentity.on("init", function (user) {
    updateAuthUI(user);
  });
  window.netlifyIdentity.on("login", function (user) {
    updateAuthUI(user);
    window.netlifyIdentity.close();
    showMessage("Signed in successfully!", "success");
  });
  window.netlifyIdentity.on("logout", function () {
    updateAuthUI(null);
    showMessage("Logged out.", "success");
  });
}

document.getElementById("login-btn").addEventListener("click", openAuthModal);
document.getElementById("gate-login-btn").addEventListener("click", openAuthModal);
document.getElementById("logout-btn").addEventListener("click", function () {
  if (window.netlifyIdentity) {
    window.netlifyIdentity.logout();
  }
});

// ==================== HOME PAGE RENDERING ====================
function renderVolunteers() {
  const list = document.getElementById("volunteer-list");
  const dropdown = document.getElementById("select-volunteer");
  document.getElementById("vol-count").textContent = volunteers.length;

  list.innerHTML = "";
  dropdown.innerHTML = "";

  for (let i = 0; i < volunteers.length; i++) {
    const vol = volunteers[i];

    const li = document.createElement("li");
    li.textContent = vol.name + " (" + vol.skill + ")";
    list.appendChild(li);

    const option = document.createElement("option");
    option.value = i;
    option.textContent = vol.name + " - " + vol.skill;
    dropdown.appendChild(option);
  }
}

function renderOpportunities() {
  const board = document.getElementById("opportunities-board");
  const dropdown = document.getElementById("select-opportunity");
  const reviewDropdown = document.getElementById("review-opp");
  const query = document.getElementById("search-input").value.trim().toLowerCase();

  board.innerHTML = "";
  dropdown.innerHTML = "";
  reviewDropdown.innerHTML = "";

  let visibleCount = 0;

  for (let i = 0; i < opportunities.length; i++) {
    const opp = opportunities[i];
    const spotsLeft = opp.spots - opp.signedUp.length;

    const option = document.createElement("option");
    option.value = i;
    option.textContent = opp.title + " (" + spotsLeft + " spots left)";
    dropdown.appendChild(option);

    const revOption = document.createElement("option");
    revOption.value = opp.title;
    revOption.textContent = opp.title;
    reviewDropdown.appendChild(revOption);

    const matchesSearch =
      opp.title.toLowerCase().includes(query) ||
      opp.skillNeeded.toLowerCase().includes(query);

    if (matchesSearch) {
      visibleCount++;
      const card = document.createElement("div");
      card.className = "opp-card";
      card.innerHTML =
        "<span class='badge'>" + opp.skillNeeded + "</span>" +
        "<h3>" + opp.title + "</h3>" +
        "<p><strong>Spots Left:</strong> " + spotsLeft + " / " + opp.spots + "</p>" +
        "<p><strong>Signed Up:</strong> " + (opp.signedUp.length > 0 ? opp.signedUp.join(", ") : "None yet") + "</p>";
      board.appendChild(card);
    }
  }

  document.getElementById("opp-count").textContent = visibleCount;
}

function addVolunteer() {
  const nameInput = document.getElementById("vol-name");
  const skillInput = document.getElementById("vol-skill");
  const name = nameInput.value.trim();
  const skill = skillInput.value.trim();

  if (name === "" || skill === "") {
    showMessage("Error: Please enter both a volunteer name and a skill.", "error");
    return;
  }

  for (let i = 0; i < volunteers.length; i++) {
    if (volunteers[i].name.toLowerCase() === name.toLowerCase()) {
      showMessage("Error: " + name + " is already registered.", "error");
      return;
    }
  }

  volunteers.push({ name: name, skill: skill });
  saveLocalData();
  nameInput.value = "";
  skillInput.value = "";

  renderVolunteers();
  showMessage("Added volunteer: " + name + " (" + skill + ").", "success");
}

function addOpportunity() {
  const titleInput = document.getElementById("opp-title");
  const skillInput = document.getElementById("opp-skill");
  const spotsInput = document.getElementById("opp-spots");

  const title = titleInput.value.trim();
  const skill = skillInput.value.trim();
  const spots = Number(spotsInput.value);

  if (title === "" || skill === "" || !Number.isInteger(spots) || spots < 1) {
    showMessage("Error: Enter a valid event title, skill, and spot count (1 or more).", "error");
    return;
  }

  opportunities.unshift({ title: title, skillNeeded: skill, spots: spots, signedUp: [] });
  saveLocalData();

  titleInput.value = "";
  skillInput.value = "";
  spotsInput.value = "5";

  renderOpportunities();
  showMessage("Posted new opportunity: " + title + ".", "success");
}

function signUpVolunteer() {
  const volIndex = Number(document.getElementById("select-volunteer").value);
  const oppIndex = Number(document.getElementById("select-opportunity").value);

  if (isNaN(volIndex) || isNaN(oppIndex) || !volunteers[volIndex] || !opportunities[oppIndex]) {
    showMessage("Error: Please select a valid volunteer and opportunity.", "error");
    return;
  }

  const volunteer = volunteers[volIndex];
  const opportunity = opportunities[oppIndex];

  if (opportunity.signedUp.includes(volunteer.name)) {
    showMessage(volunteer.name + " is already signed up for " + opportunity.title + ".", "error");
  } else if (opportunity.signedUp.length >= opportunity.spots) {
    showMessage("Sorry, no spots left for " + opportunity.title + ".", "error");
  } else {
    opportunity.signedUp.push(volunteer.name);
    saveLocalData();
    renderOpportunities();
    showMessage("Success! " + volunteer.name + " signed up for " + opportunity.title + ".", "success");
  }
}

// ==================== ANALYTICS PAGE ====================
function renderAnalytics() {
  let totalSpots = 0;
  let filledSpots = 0;
  const skillCounts = {};

  for (let i = 0; i < opportunities.length; i++) {
    const opp = opportunities[i];
    totalSpots += opp.spots;
    filledSpots += opp.signedUp.length;
    skillCounts[opp.skillNeeded] = (skillCounts[opp.skillNeeded] || 0) + 1;
  }

  document.getElementById("stat-volunteers").textContent = volunteers.length;
  document.getElementById("stat-opportunities").textContent = opportunities.length;
  document.getElementById("stat-spots").textContent = filledSpots + " / " + totalSpots;
  document.getElementById("stat-reviews").textContent = reviews.length;

  // Render skill bar chart
  const barContainer = document.getElementById("skill-bars");
  barContainer.innerHTML = "";
  const sortedSkills = Object.entries(skillCounts).sort((a, b) => b[1] - a[1]);
  const maxCount = sortedSkills.length > 0 ? sortedSkills[0][1] : 1;

  for (let i = 0; i < sortedSkills.length; i++) {
    const [skill, count] = sortedSkills[i];
    const pct = Math.round((count / maxCount) * 100);
    const row = document.createElement("div");
    row.className = "bar-row";
    row.innerHTML =
      "<div class='bar-label'><span>" + skill + "</span><span>" + count + " shifts</span></div>" +
      "<div class='bar-track'><div class='bar-fill' style='width:" + pct + "%'></div></div>";
    barContainer.appendChild(row);
  }

  // Render top active shifts
  const topList = document.getElementById("top-shifts-list");
  topList.innerHTML = "";
  const sortedOpps = [...opportunities].sort((a, b) => b.signedUp.length - a.signedUp.length).slice(0, 6);

  for (let i = 0; i < sortedOpps.length; i++) {
    const opp = sortedOpps[i];
    const li = document.createElement("li");
    li.textContent = opp.title + " — " + opp.signedUp.length + " / " + opp.spots + " signed up";
    topList.appendChild(li);
  }
}

// ==================== REVIEWS BACKEND (NETLIFY FUNCTION + BLOBS) ====================
function renderReviews() {
  const feed = document.getElementById("reviews-list");
  feed.innerHTML = "";

  if (reviews.length === 0) {
    feed.innerHTML = "<p class='muted'>No reviews yet. Log in to write the first review!</p>";
    return;
  }

  for (let i = 0; i < reviews.length; i++) {
    const rev = reviews[i];
    const stars = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);

    const item = document.createElement("div");
    item.className = "review-item";

    const top = document.createElement("div");
    top.className = "review-top";

    const titleEl = document.createElement("strong");
    titleEl.textContent = rev.opportunity;

    const starsEl = document.createElement("span");
    starsEl.className = "review-stars";
    starsEl.textContent = stars;

    top.appendChild(titleEl);
    top.appendChild(starsEl);

    const meta = document.createElement("div");
    meta.className = "review-meta";
    meta.textContent = "By " + rev.author + " • " + new Date(rev.createdAt).toLocaleDateString();

    const body = document.createElement("p");
    body.style.margin = "0";
    body.textContent = rev.comment;

    item.appendChild(top);
    item.appendChild(meta);
    item.appendChild(body);
    feed.appendChild(item);
  }
}

async function loadReviews() {
  try {
    const res = await fetch("/.netlify/functions/reviews");
    if (!res.ok) throw new Error("Backend unavailable");
    reviews = await res.json();
  } catch (err) {
    // Fallback if previewing locally outside Netlify
    reviews = JSON.parse(localStorage.getItem("vh_reviews_fallback")) || [];
  }
  renderReviews();
}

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

    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || "Failed to save review");
    }

    reviews = await res.json();
    document.getElementById("review-text").value = "";
    renderReviews();
    showMessage("Review saved! It will stay after refreshing.", "success");
  } catch (err) {
    showMessage("Error: " + err.message, "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Review";
  }
}

document.getElementById("add-vol-btn").addEventListener("click", addVolunteer);
document.getElementById("add-opp-btn").addEventListener("click", addOpportunity);
document.getElementById("signup-btn").addEventListener("click", signUpVolunteer);
document.getElementById("search-input").addEventListener("input", renderOpportunities);
document.getElementById("review-form").addEventListener("submit", submitReview);
document.getElementById("reload-reviews-btn").addEventListener("click", loadReviews);
document.getElementById("reset-data-btn").addEventListener("click", function () {
  localStorage.removeItem("vh_volunteers");
  localStorage.removeItem("vh_opportunities");
  volunteers = structuredClone(DEFAULT_VOLUNTEERS);
  opportunities = structuredClone(DEFAULT_OPPORTUNITIES);
  renderVolunteers();
  renderOpportunities();
  showMessage("Demo data reset to defaults.", "success");
});

renderVolunteers();
renderOpportunities();
loadReviews();