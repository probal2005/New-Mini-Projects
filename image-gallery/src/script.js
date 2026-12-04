// --- Custom Text Splitter (The "Free" Alternative to SplitText) ---
function splitTextIntoLines(element) {
  const text = element.innerText;
  const words = text.split(" ");
  element.innerHTML = "";

  words.forEach((word) => {
    const span = document.createElement("span");
    span.style.display = "inline-block";
    span.classList.add("line-parent");
    span.innerHTML = `<span class="line-child" style="display:inline-block">${word}&nbsp;</span>`;
    element.appendChild(span);
  });
  return element.querySelectorAll(".line-child");
}

// --- Init Constants ---
const track = document.querySelector(".gallery-track");
const cards = document.querySelectorAll(".card");
const cursor = document.getElementById("cursor");
const fsView = document.querySelector(".fullscreen-view");

let scrollPos = 0;
let targetScroll = 0;
let isLocked = false;

// --- Mouse & 3D Tilt ---
window.addEventListener("mousemove", (e) => {
  gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.1 });

  if (!isLocked) {
    const x = (e.clientX / window.innerWidth - 0.5) * 20;
    const y = (e.clientY / window.innerHeight - 0.5) * -20;
    gsap.to(".scene", {
      rotateY: x,
      rotateX: y,
      duration: 2,
      ease: "power2.out"
    });
  }
});

// --- Smooth Horizontal Scroll ---
window.addEventListener("wheel", (e) => {
  if (isLocked) return;
  targetScroll += e.deltaY;
  targetScroll = Math.max(
    0,
    Math.min(targetScroll, track.offsetWidth - window.innerWidth + 500)
  );
});

function animateScroll() {
  if (!isLocked) {
    scrollPos += (targetScroll - scrollPos) * 0.05;
    gsap.set(track, { x: -scrollPos });

    // Tilt cards based on velocity
    const velocity = (targetScroll - scrollPos) * 0.01;
    cards.forEach((card) => {
      gsap.set(card, { rotateY: velocity * 2, skewX: velocity });
    });
  }
  requestAnimationFrame(animateScroll);
}
animateScroll();

// --- Fullscreen Transition ---
cards.forEach((card) => {
  card.addEventListener("mouseenter", () => cursor.classList.add("active"));
  card.addEventListener("mouseleave", () => cursor.classList.remove("active"));

  card.addEventListener("click", () => {
    isLocked = true;
    const img = card.querySelector("img").src;
    const title = card.dataset.title;
    const desc = card.dataset.desc;

    document.getElementById("fs-image").src = img;
    const titleEl = document.getElementById("fs-title");
    titleEl.innerText = title;
    document.getElementById("fs-desc").innerText = desc;

    // Apply the manual split
    const titleLines = splitTextIntoLines(titleEl);

    const tl = gsap.timeline();
    tl.to(".scene", {
      opacity: 0,
      scale: 0.9,
      duration: 0.8,
      ease: "power4.inOut"
    })
      .set(fsView, { visibility: "visible", opacity: 1 }, "-=0.4")
      .fromTo(
        "#fs-image",
        { scale: 1.5 },
        { scale: 1, duration: 1.5, ease: "expo.out" },
        "-=0.2"
      )
      .fromTo(
        titleLines,
        { y: 100 },
        { y: 0, duration: 1, stagger: 0.05, ease: "power4.out" },
        "-=1"
      )
      .to("#fs-desc", { opacity: 1, duration: 1 }, "-=0.5");
  });
});

document.querySelector(".close-btn").addEventListener("click", () => {
  const tl = gsap.timeline({
    onComplete: () => {
      isLocked = false;
    }
  });
  tl.to(".fullscreen-view", { opacity: 0, duration: 0.5 })
    .set(".fullscreen-view", { visibility: "hidden" })
    .to(".scene", { opacity: 1, scale: 1, duration: 0.8, ease: "power4.out" });

  gsap.set("#fs-desc", { opacity: 0 });
});

// Entrance
gsap.from(".card", {
  opacity: 0,
  y: 100,
  stagger: 0.1,
  duration: 1.5,
  ease: "power4.out"
});
