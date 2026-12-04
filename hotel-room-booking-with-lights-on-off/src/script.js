// Initialize Lucide Icons immediately so they show up on first load
lucide.createIcons();

// State Variables
let isDarkMode = false;
let isLampOn = false;

// DOM Elements
const bodyBg = document.getElementById("bodyBg");
const themeToggleBtn = document.getElementById("themeToggle");
const lampToggleBtn = document.getElementById("lampToggle");

// --- Logic to Handle Background & Icon Changes ---

function updateUI() {
  // 1. Determine Background Image based on the 4-state matrix
  let bgImageName = "";
  if (!isDarkMode && !isLampOn) bgImageName = "https://iili.io/f1omEoG.png";
  else if (!isDarkMode && isLampOn) bgImageName = "https://iili.io/f1omWKl.png";
  else if (isDarkMode && !isLampOn) bgImageName = "https://iili.io/f1omxta.png";
  else if (isDarkMode && isLampOn) bgImageName = "https://iili.io/f1oma9t.png";

  // Apply background image to the Body
  bodyBg.style.backgroundImage = `url('${bgImageName}')`;

  // 2. Update Icons based on state
  // We replace the innerHTML of the buttons with the correct Lucide tag

  // Theme Icon Update
  if (isDarkMode) {
    themeToggleBtn.innerHTML = '<i data-lucide="moon"></i>';
    document.body.classList.add("dark-mode");
    // Fix for date input calendar icon color in Chrome
    document.documentElement.style.setProperty("--darkModeInvert", 1);
  } else {
    themeToggleBtn.innerHTML = '<i data-lucide="sun"></i>';
    document.body.classList.remove("dark-mode");
    document.documentElement.style.setProperty("--darkModeInvert", 0);
  }

  // Lamp Icon Update
  if (isLampOn) {
    // Using a different color style for the "On" state
    lampToggleBtn.innerHTML =
      '<i data-lucide="lightbulb" style="color: #ffbf00; fill: #ffbf00;"></i>';
  } else {
    lampToggleBtn.innerHTML = '<i data-lucide="lightbulb-off"></i>';
  }

  // IMPORTANT: Re-run Lucide to parse the newly injected <i> tags
  lucide.createIcons();
}

// Event Listeners
themeToggleBtn.addEventListener("click", () => {
  isDarkMode = !isDarkMode;
  updateUI();
});

lampToggleBtn.addEventListener("click", () => {
  isLampOn = !isLampOn;
  updateUI();
});
