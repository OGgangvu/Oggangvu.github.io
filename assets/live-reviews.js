(() => {
  "use strict";

  const FEED_URL = "https://ogs-discord-reviews.pedroalonso26.workers.dev/reviews";
  const REFRESH_MS = 60_000;
  const ROTATE_MS = 6_500;

  const image = document.getElementById("review-image");
  const loading = document.getElementById("review-loading");
  const empty = document.getElementById("review-empty");
  const counter = document.getElementById("review-counter");
  const prev = document.getElementById("review-prev");
  const next = document.getElementById("review-next");

  if (!image || !loading || !empty || !counter || !prev || !next) return;

  let reviews = [];
  let current = 0;
  let rotationTimer = null;

  function showReview(index) {
    if (!reviews.length) return;
    current = (index + reviews.length) % reviews.length;
    const item = reviews[current];
    image.classList.add("is-changing");
    const preload = new Image();
    preload.onload = () => {
      image.src = item.imageUrl;
      image.hidden = false;
      loading.hidden = true;
      empty.hidden = true;
      counter.textContent = `${current + 1} of ${reviews.length}`;
      requestAnimationFrame(() => image.classList.remove("is-changing"));
    };
    preload.onerror = () => {
      image.classList.remove("is-changing");
      counter.textContent = "Image unavailable";
    };
    preload.src = item.imageUrl;
  }

  async function loadReviews() {
    try {
      const response = await fetch(FEED_URL, { cache: "no-store" });
      if (!response.ok) throw new Error(`Feed returned ${response.status}`);
      const data = await response.json();
      const incoming = Array.isArray(data.reviews) ? data.reviews : [];

      // Only use image URLs from the feed. No author, username, or avatar is rendered.
      reviews = incoming
        .filter(item => item && typeof item.imageUrl === "string")
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

      if (!reviews.length) {
        image.hidden = true;
        loading.hidden = true;
        empty.hidden = false;
        counter.textContent = "0 reviews";
        return;
      }
      showReview(Math.min(current, reviews.length - 1));
    } catch (error) {
      loading.hidden = true;
      empty.hidden = false;
      empty.textContent = "Reviews are temporarily unavailable. Please check back soon.";
      counter.textContent = "Unavailable";
    }
  }

  prev.addEventListener("click", () => showReview(current - 1));
  next.addEventListener("click", () => showReview(current + 1));

  loadReviews();
  rotationTimer = window.setInterval(() => {
    if (reviews.length > 1) showReview(current + 1);
  }, ROTATE_MS);
  window.setInterval(loadReviews, REFRESH_MS);
})();
