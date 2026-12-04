tailwind.config = {
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "sans-serif"]
      },
      colors: {
        primary: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a"
        }
      }
    }
  }
};
// Modal functionality
const wishlistBtn = document.getElementById("wishlistBtn");
const calendarBtn = document.getElementById("calendarBtn");
const wishlistModal = document.getElementById("wishlistModal");
const calendarModal = document.getElementById("calendarModal");
const closeWishlistModal = document.getElementById("closeWishlistModal");
const closeCalendarModal = document.getElementById("closeCalendarModal");

wishlistBtn.addEventListener("click", () => {
  wishlistModal.style.display = "flex";
});

calendarBtn.addEventListener("click", () => {
  calendarModal.style.display = "flex";
});

closeWishlistModal.addEventListener("click", () => {
  wishlistModal.style.display = "none";
});

closeCalendarModal.addEventListener("click", () => {
  calendarModal.style.display = "none";
});

// Close modals when clicking outside
window.addEventListener("click", (e) => {
  if (e.target === wishlistModal) wishlistModal.style.display = "none";
  if (e.target === calendarModal) calendarModal.style.display = "none";
});

// Accordion functionality
const contactToggle = document.getElementById("contactToggle");
const contactContent = document.getElementById("contactContent");
const contactIcon = document.getElementById("contactIcon");

contactToggle.addEventListener("click", () => {
  contactContent.classList.toggle("open");
  if (contactContent.classList.contains("open")) {
    contactIcon.classList.remove("fa-chevron-down");
    contactIcon.classList.add("fa-chevron-up");
  } else {
    contactIcon.classList.remove("fa-chevron-up");
    contactIcon.classList.add("fa-chevron-down");
  }
});
