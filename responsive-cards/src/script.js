// Add interactive functionality
document.addEventListener("DOMContentLoaded", function () {
  // Add click handlers for cards
  const majorCards = document.querySelectorAll(".major-card");
  const groupCards = document.querySelectorAll(".group-card");

  majorCards.forEach((card) => {
    card.addEventListener("click", function () {
      console.log(
        "Major card clicked:",
        this.querySelector(".major-name").textContent
      );
    });
  });

  groupCards.forEach((card) => {
    card.addEventListener("click", function () {
      console.log(
        "Group card clicked:",
        this.querySelector(".group-name").textContent
      );
    });
  });

  // Animate cards on load
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animationDelay = `${Math.random() * 0.3}s`;
        entry.target.classList.add("animated");
      }
    });
  });

  [...majorCards, ...groupCards].forEach((card) => {
    observer.observe(card);
  });
});
