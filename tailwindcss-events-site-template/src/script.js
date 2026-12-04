tailwind.config = {
  theme: {
    extend: {
      colors: {
        primary: {
          900: "#0a0a0a",
          800: "#121212",
          700: "#1a1a1a"
        },
        gold: {
          500: "#D4AF37",
          400: "#E6C229",
          300: "#F0D67C"
        }
      },
      fontFamily: {
        heading: ['"Cormorant Garamond"', "serif"],
        body: ['"Montserrat"', "sans-serif"]
      },
      animation: {
        "fade-in": "fadeIn 1s ease-out forwards",
        "slide-up": "slideUp 0.8s ease-out forwards",
        float: "float 6s ease-in-out infinite"
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(20px)" },
          "100%": { opacity: 1, transform: "translateY(0)" }
        },
        slideUp: {
          "0%": { opacity: 0, transform: "translateY(30px)" },
          "100%": { opacity: 1, transform: "translateY(0)" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" }
        }
      }
    }
  }
};
// Countdown Timer
function updateCountdown() {
  const eventDate = new Date("October 15, 2028 18:00:00").getTime();
  const now = new Date().getTime();
  const diff = eventDate - now;

  if (diff <= 0) {
    document.getElementById("days").textContent = "00";
    document.getElementById("hours").textContent = "00";
    document.getElementById("minutes").textContent = "00";
    document.getElementById("seconds").textContent = "00";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  document.getElementById("days").textContent = days
    .toString()
    .padStart(2, "0");
  document.getElementById("hours").textContent = hours
    .toString()
    .padStart(2, "0");
  document.getElementById("minutes").textContent = minutes
    .toString()
    .padStart(2, "0");
  document.getElementById("seconds").textContent = seconds
    .toString()
    .padStart(2, "0");
}

// Initialize countdown
updateCountdown();
const countdownInterval = setInterval(updateCountdown, 1000);

// Scroll Reveal Animation
function revealOnScroll() {
  const revealElements = document.querySelectorAll(".scroll-reveal");

  revealElements.forEach((element) => {
    const elementTop = element.getBoundingClientRect().top;
    const elementVisible = 150;

    if (elementTop < window.innerHeight - elementVisible) {
      element.classList.add("visible");
    }
  });
}

// Initial reveal
window.addEventListener("load", () => {
  // Fade in hero elements
  document.querySelectorAll(".animate-fade-in").forEach((el, index) => {
    setTimeout(() => {
      el.style.opacity = "1";
      el.style.transform = "translateY(0)";
      el.style.transition = "opacity 1s ease-out, transform 1s ease-out";
    }, index * 300);
  });

  // Trigger initial scroll reveal
  revealOnScroll();
});

// Scroll event for reveal
window.addEventListener("scroll", revealOnScroll);

// Clean up interval on page unload
window.addEventListener("beforeunload", () => {
  clearInterval(countdownInterval);
});
