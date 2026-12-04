const photos = [
  {
    src:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?q=80&w=500&auto=format&fit=crop",
    title: "Shibuya crossing",
    place: "Tokyo",
    no: "01"
  },
  {
    src:
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=500&auto=format&fit=crop",
    title: "Torii at dusk",
    place: "Kyoto",
    no: "02"
  },
  {
    src:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=500&auto=format&fit=crop",
    title: "Mount Fuji, clear morning",
    place: "Yamanashi",
    no: "03"
  },
  {
    src:
      "https://images.unsplash.com/photo-1528360983277-13d401cdc186?q=80&w=500&auto=format&fit=crop",
    title: "Shinkansen platform",
    place: "Tokyo",
    no: "04"
  },
  {
    src:
      "https://images.unsplash.com/photo-1480796927426-f609979314bd?q=80&w=500&auto=format&fit=crop",
    title: "Bamboo grove path",
    place: "Arashiyama",
    no: "05"
  },
  {
    src:
      "https://images.unsplash.com/photo-1542640244-7e672d6cef4e?q=80&w=500&auto=format&fit=crop",
    title: "Backstreet lanterns",
    place: "Osaka",
    no: "06"
  },
  {
    src:
      "https://images.unsplash.com/photo-1492571350019-22de08371fd3?q=80&w=500&auto=format&fit=crop",
    title: "Snow monkeys, onsen",
    place: "Nagano",
    no: "07"
  },
  {
    src:
      "https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?q=80&w=500&auto=format&fit=crop",
    title: "Pagoda, autumn light",
    place: "Kyoto",
    no: "08"
  },
  {
    src:
      "https://images.unsplash.com/photo-1528164344705-47542687000d?q=80&w=500&auto=format&fit=crop",
    title: "Deer park, evening",
    place: "Nara",
    no: "09"
  },
  {
    src:
      "https://images.unsplash.com/photo-1532236204992-f5e85c024202?q=80&w=500&auto=format&fit=crop",
    title: "Mountain ropeway",
    place: "Hakone",
    no: "10"
  }
];

const CARD_WIDTH = 168;

const stage = document.getElementById("stage");
const dotsContainer = document.getElementById("dots");
const liveRegion = document.getElementById("live-region");
const frameLabel = document.getElementById("frame-label");
const frameCount = document.getElementById("frame-count");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");

let current = 2;
const drag = { startX: 0, dragging: false };

function clampIndex(i) {
  return Math.min(photos.length - 1, Math.max(0, i));
}

function buildSlides() {
  photos.forEach((photo, i) => {
    const slide = document.createElement("figure");
    slide.className = "slide";
    slide.dataset.index = i;
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "slide");
    slide.setAttribute(
      "aria-label",
      `${i + 1} of ${photos.length}: ${photo.title}, ${photo.place}`
    );
    slide.tabIndex = -1;

    const frame = document.createElement("div");
    frame.className = "slide-frame";

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.title;
    img.draggable = false;
    img.loading = "lazy";

    frame.appendChild(img);

    const caption = document.createElement("figcaption");
    caption.innerHTML = `<span class="title">${photo.title}</span><br><span class="place">${photo.place}</span>`;

    slide.appendChild(frame);
    slide.appendChild(caption);

    slide.addEventListener("click", () => goTo(i));

    stage.appendChild(slide);
  });
}

function buildDots() {
  photos.forEach((photo, i) => {
    const btn = document.createElement("button");
    btn.className = "dot-btn";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-label", `Go to ${photo.title}`);
    btn.dataset.index = i;

    const dot = document.createElement("span");
    dot.className = "dot";
    btn.appendChild(dot);

    btn.addEventListener("click", () => goTo(i));

    dotsContainer.appendChild(btn);
  });
}

function render() {
  const slides = stage.querySelectorAll(".slide");
  slides.forEach((slide) => {
    const i = Number(slide.dataset.index);
    const offset = i - current;
    const isCurrent = offset === 0;
    const distance = Math.abs(offset);
    const sign = Math.sign(offset);
    const visible = distance <= 4;

    const x = sign * (CARD_WIDTH * 0.62 + Math.min(distance, 3) * 14);
    const rotateY = sign * -42;
    const scale = isCurrent ? 1 : 1 - Math.min(distance, 3) * 0.08;

    slide.style.transform = `translateX(${x}px) rotateY(${rotateY}deg) scale(${scale})`;
    slide.style.opacity = visible ? "1" : "0";
    slide.style.zIndex = 10 - distance;
    slide.style.pointerEvents = visible ? "auto" : "none";
    slide.classList.toggle("is-current", isCurrent);
    slide.setAttribute("aria-current", isCurrent);
    slide.tabIndex = isCurrent ? 0 : -1;
  });

  dotsContainer.querySelectorAll(".dot-btn").forEach((btn) => {
    const i = Number(btn.dataset.index);
    const isCurrent = i === current;
    btn.classList.toggle("is-active", isCurrent);
    btn.setAttribute("aria-selected", isCurrent);
  });

  const photo = photos[current];
  frameLabel.textContent = `FRAME ${photo.no}`;
  frameCount.textContent = `${String(current + 1).padStart(2, "0")} / ${String(
    photos.length
  ).padStart(2, "0")}`;
  liveRegion.textContent = `Frame ${current + 1} of ${photos.length}, ${
    photo.title
  }, ${photo.place}`;

  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === photos.length - 1;
}

function goTo(i) {
  current = clampIndex(i);
  render();
}

function prev() {
  goTo(current - 1);
}

function next() {
  goTo(current + 1);
}

prevBtn.addEventListener("click", prev);
nextBtn.addEventListener("click", next);

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") prev();
  if (e.key === "ArrowRight") next();
});

stage.addEventListener("pointerdown", (e) => {
  drag.startX = e.clientX;
  drag.dragging = true;
});

stage.addEventListener("pointerup", (e) => {
  if (!drag.dragging) return;
  const delta = e.clientX - drag.startX;
  if (delta > 40) prev();
  else if (delta < -40) next();
  drag.dragging = false;
});

buildSlides();
buildDots();
render();
