
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const app = document.getElementById("app");
  const pinInput = document.getElementById("app-pin-hidden-input");
  const pinDigits = document.querySelectorAll(".app-pin-digit");

  const signInButton = document.getElementById("sign-in-button");
  const signOutButton = document.getElementById("sign-out-button");
  const cancelButton = document.getElementById("app-pin-cancel-text");
  const pinWrapper = document.getElementById("app-pin-wrapper");
  const background = document.getElementById("app-background");

  const correctPin = "1234";
  let loginTimeout;

  // --------------------------------------------------
  // CLOCK
  // --------------------------------------------------

  function updateClock() {
    const now = new Date();

    const time = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });

    document.getElementById("clock").textContent = time;
    document.getElementById("dashboard-clock").textContent = time;
  }

  updateClock();
  setInterval(updateClock, 1000);

  // --------------------------------------------------
  // APPLICATION STATES
  // --------------------------------------------------

  const UserStatus = {
    LOGGED_OUT: "logged-out",
    LOGGING_IN: "logging-in",
    VERIFYING: "verifying-log-in",
    LOGGED_IN: "logged-in",
    ERROR: "log-in-error"
  };

  function setUserStatus(status) {
    app.className = status;
  }

  function openLogin() {
    clearTimeout(loginTimeout);

    pinInput.value = "";
    updatePinDisplay();

    setUserStatus(UserStatus.LOGGING_IN);

    setTimeout(() => {
      pinInput.focus();
    }, 300);
  }

  function closeLogin() {
    clearTimeout(loginTimeout);
    pinInput.value = "";
    updatePinDisplay();
    setUserStatus(UserStatus.LOGGED_OUT);
  }

  function signOut() {
    clearTimeout(loginTimeout);
    pinInput.value = "";
    updatePinDisplay();
    setUserStatus(UserStatus.LOGGED_OUT);
  }

  // --------------------------------------------------
  // PIN DISPLAY
  // --------------------------------------------------

  function updatePinDisplay() {
    const value = pinInput.value;

    pinDigits.forEach((digit, index) => {
      digit.classList.toggle("filled", index < value.length);
      digit.classList.toggle("focused", index === value.length);
    });
  }

  pinInput.addEventListener("input", () => {
    pinInput.value = pinInput.value.replace(/\D/g, "").slice(0, 4);

    updatePinDisplay();

    if (pinInput.value.length === 4) {
      verifyPin();
    }
  });

  // --------------------------------------------------
  // PIN VERIFICATION
  // --------------------------------------------------

  function verifyPin() {
    const enteredPin = pinInput.value;

    if (enteredPin.length !== 4) return;

    setUserStatus(UserStatus.VERIFYING);

    loginTimeout = setTimeout(() => {
      if (enteredPin === correctPin) {
        setUserStatus(UserStatus.LOGGED_IN);
        pinInput.value = "";
        updatePinDisplay();
      } else {
        setUserStatus(UserStatus.ERROR);

        setTimeout(() => {
          if (app.classList.contains(UserStatus.ERROR)) {
            pinInput.value = "";
            updatePinDisplay();
            setUserStatus(UserStatus.LOGGING_IN);
            pinInput.focus();
          }
        }, 1200);
      }
    }, 1200);
  }

  // --------------------------------------------------
  // LOGIN BUTTONS
  // --------------------------------------------------

  signInButton.addEventListener("click", openLogin);

  signOutButton.addEventListener("click", signOut);

  cancelButton.addEventListener("click", closeLogin);

  background.addEventListener("click", () => {
    if (app.classList.contains(UserStatus.LOGGED_OUT)) {
      openLogin();
    }
  });

  pinWrapper.addEventListener("click", () => {
    pinInput.focus();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (
        app.classList.contains(UserStatus.LOGGING_IN) ||
        app.classList.contains(UserStatus.ERROR)
      ) {
        closeLogin();
      }
    }
  });

  // --------------------------------------------------
  // WEATHER CARDS
  // --------------------------------------------------

  const weatherData = [
    { day: "Mon", temperature: 72, type: "sunny", icon: "fa-sun" },
    { day: "Tues", temperature: 75, type: "sunny", icon: "fa-sun" },
    { day: "Wed", temperature: 68, type: "cloudy", icon: "fa-cloud" },
    { day: "Thurs", temperature: 64, type: "rainy", icon: "fa-cloud-rain" },
    { day: "Fri", temperature: 61, type: "stormy", icon: "fa-cloud-bolt" },
    { day: "Sat", temperature: 76, type: "sunny", icon: "fa-sun" },
    { day: "Sun", temperature: 70, type: "cloudy", icon: "fa-cloud" }
  ];

  const weatherContainer = document.getElementById("weather-cards");

  weatherData.forEach((day) => {
    const card = document.createElement("div");
    card.className = "day-card";

    card.innerHTML = `
      <div class="day-card-content">
        <span class="day-weather-temperature">
          ${day.temperature}<span class="day-weather-temperature-unit">°F</span>
        </span>

        <i class="day-weather-icon ${day.type} fa-solid ${day.icon}"></i>

        <span class="day-name">${day.day}</span>
      </div>
    `;

    weatherContainer.appendChild(card);
  });

  // --------------------------------------------------
  // ROOM LIGHTING CARDS
  // --------------------------------------------------

  const roomData = [
    {
      title: "Living Room",
      desc: "Lights",
      image: "https://hommes.studio/wp-content/uploads/what-is-brutalist-design-brutalist-furniture-1.jpg"
    },
    {
      title: "Master Bedroom",
      desc: "Lights",
      image: "https://cdn.home-designing.com/wp-content/uploads/2019/02/master-bedroom-curtains.jpg"
    },
    {
      title: "Kitchen",
      desc: "Lights",
      image: "https://cdn.habitusliving.com/wp-content/uploads/CanadianBayMakerMayccDanielFuge_kitchen-island.jpg"
    },
    {
      title: "Office",
      desc: "Lights",
      image: "https://cdn.home-designing.com/wp-content/uploads/2021/03/black-home-office.jpg"
    }
  ];

  const roomContainer = document.getElementById("room-cards");

  roomData.forEach((room) => {
    const card = document.createElement("div");
    card.className = "restaurant-card background-image";
    card.style.backgroundImage = `url("${room.image}")`;

    card.innerHTML = `
      <div class="restaurant-card-content">
        <div class="restaurant-card-content-items">
          <span class="restaurant-card-title">${room.title}</span>
          <span class="restaurant-card-desc">${room.desc}</span>
        </div>
      </div>
    `;

    roomContainer.appendChild(card);
  });

  // --------------------------------------------------
  // SMART HOME DEVICE CARDS
  // --------------------------------------------------

  const toolsData = [
    {
      label: "Connected",
      name: "Air Conditioner",
      icon: "fa-snowflake",
      image: "https://scottbrothersnc.com/wp-content/uploads/AC_A_002-ductless-AC-1.jpg"
    },
    {
      label: "Air Purifier",
      name: "Connected",
      icon: "fa-wind",
      image: "https://blog-123-bucket.s3.amazonaws.com/wp-content/uploads/2020/11/27043913/123design.CleanTech_UVC_air_purifier_hero_01-1024x683.jpg"
    },
    {
      label: "Control",
      name: "Apple TV",
      icon: "fa-tv",
      image: "https://i.pinimg.com/originals/2f/e1/35/2fe1356ea7e1949bb827bc2ef4394c99.jpg"
    },
    {
      label: "Utilities",
      name: "Energy Usage",
      icon: "fa-battery-bolt",
      image: "https://cdn.dribbble.com/users/937241/screenshots/3739479/power_3.jpg?compress=1&resize=800x600&vertical=top"
    },
    {
      label: "Network",
      name: "Wifi",
      icon: "fa-wifi",
      image: "https://www.netgear.com/ie/media/WiFi_page_thin_banner_mobile_tcm161-129895.jpg"
    },
    {
      label: "Audio",
      name: "Home Speakers",
      icon: "fa-volume-high",
      image: "https://www.audiocontrol.com/wp-content/uploads/2020/05/new-home-theater-web-slide-v1.jpg"
    }
  ];

  const toolContainer = document.getElementById("tool-cards");

  toolsData.forEach((tool) => {
    const card = document.createElement("div");
    card.className = "tool-card";

    card.innerHTML = `
      <div
        class="tool-card-background background-image"
        style="background-image: url('${tool.image}')"
      ></div>

      <div class="tool-card-content">
        <div class="tool-card-content-header">
          <span class="tool-card-label">${tool.label}</span>
          <span class="tool-card-name">${tool.name}</span>
        </div>

        <i class="fa-solid ${tool.icon} tool-card-icon"></i>
      </div>
    `;

    toolContainer.appendChild(card);
  });

  // --------------------------------------------------
  // OTHER DASHBOARD CARDS
  // --------------------------------------------------

  const dashboardData = [
    {
      title: "Tesla Powerwall",
      desc: "Dashboard Stats",
      icon: "fa-battery-full",
      image: "https://www.tesla.com/sites/default/files/powerwall/hero/D_PW_Hero_2880x1800.jpg"
    },
    {
      title: "Solar Power",
      desc: "Energy Production",
      icon: "fa-solar-panel",
      image: "https://media.wired.com/photos/5db373b7dea30b00096c6bbe/16:9/w_2400,h_1350,c_limit/Transpo-Tesla_solar_roof.jpg"
    },
    {
      title: "Your Charging Station",
      desc: "Your EV Charging Stats",
      icon: "fa-charging-station",
      image: "https://www.solarreviews.com/content/images/blog/post/focus_images/77_77-are-tesla-solar-panels-the-best-option.jpg"
    },
    {
      title: "Home Security System",
      desc: "Your Home Security Overview",
      icon: "fa-camera",
      image: "https://www.safewise.com/app/uploads/facebook-security-control-panel-comparison.jpg"
    }
  ];

  const dashboardContainer = document.getElementById("dashboard-cards");

  dashboardData.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "movie-card";
    card.id = `movie-card-${index + 1}`;

    card.innerHTML = `
      <div
        class="movie-card-background background-image"
        style="background-image: url('${item.image}')"
      ></div>

      <div class="movie-card-content">
        <div class="movie-card-info">
          <span class="movie-card-title">${item.title}</span>
          <span class="movie-card-desc">${item.desc}</span>
        </div>

        <i class="fa-solid ${item.icon}"></i>
      </div>
    `;

    dashboardContainer.appendChild(card);
  });

  // --------------------------------------------------
  // QUICK NAVIGATION
  // --------------------------------------------------

  const quickNavItems = document.querySelectorAll(".quick-nav-item");

  quickNavItems.forEach((item) => {
    item.addEventListener("click", () => {
      const label = item.textContent.trim();

      if (label === "Energy Production") {
        document.getElementById("movies-section").scrollIntoView({
          behavior: "smooth"
        });
      } else if (label === "Thermostat") {
        document.getElementById("tools-section").scrollIntoView({
          behavior: "smooth"
        });
      } else if (label === "All-Lights") {
        document.getElementById("restaurants-section").scrollIntoView({
          behavior: "smooth"
        });
      } else if (label === "Goodnight") {
        signOut();
      }
    });
  });

});
