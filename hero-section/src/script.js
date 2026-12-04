// Rotating Animation Logic
const ring = document.getElementById("rotatingRing");
let currentRotation = 0;
let targetRotation = 0;

window.addEventListener("scroll", () => {
  targetRotation = window.scrollY * 0.05;
});

function animate() {
  currentRotation += (targetRotation - currentRotation) * 0.1;
  ring.style.transform = `translate(-50%, -50%) rotate(${currentRotation}deg)`;
  requestAnimationFrame(animate);
}

animate();

// Radius Slider Logic
const radiusSlider = document.getElementById("radiusSlider");
const radiusValue = document.getElementById("radiusValue");
const root = document.documentElement;

radiusSlider.addEventListener("input", (e) => {
  const newValue = e.target.value;
  // Update the CSS variable globally
  root.style.setProperty("--ring-size", `${newValue}vmin`);
  // Update the text label for feedback
  radiusValue.textContent = `${newValue}vmin`;
});
