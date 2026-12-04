let bookings = {
  total: 0,
  days: {}
};

let selectedDays = [];
const MAX_SELECTIONS = 3;
const MAX_BOOKINGS = 30;

function generateWeekDays() {
  const days = [];
  const today = new Date();
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
  ];

  for (let i = 1; i <= 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    const dayName = dayNames[date.getDay()];
    const dateStr = date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });

    days.push({
      id: `day${i}`,
      name: dayName,
      date: dateStr,
      fullDate: date
    });

    bookings.days[`day${i}`] = 0;
  }

  return days;
}

function renderDays() {
  const dayGrid = document.getElementById("dayGrid");
  const days = generateWeekDays();

  dayGrid.innerHTML = days
    .map((day) => {
      const isBooked = bookings.days[day.id] >= 10;
      const isSelected = selectedDays.includes(day.id);
      const disabledClass = isBooked ? "disabled" : "";
      const selectedClass = isSelected ? "selected" : "";

      return `
                    <div class="day-card ${disabledClass} ${selectedClass}" data-day="${
        day.id
      }" onclick="toggleDay('${day.id}', ${isBooked})">
                        <div class="day-checkbox"></div>
                        <div class="day-info">
                            <div class="day-name">${day.name}</div>
                            <div class="day-date">${day.date}</div>
                        </div>
                        ${
                          isBooked
                            ? '<div class="day-badge">Fully Booked</div>'
                            : ""
                        }
                    </div>
                `;
    })
    .join("");
}

function toggleDay(dayId, isBooked) {
  if (isBooked) return;

  const index = selectedDays.indexOf(dayId);

  if (index > -1) {
    selectedDays.splice(index, 1);
  } else {
    if (selectedDays.length < MAX_SELECTIONS) {
      selectedDays.push(dayId);
    } else {
      showAlert("You can only select 3 days. Please deselect a day first.");
      return;
    }
  }

  updateSelectionUI();
}

function updateSelectionUI() {
  const count = selectedDays.length;
  const progress = (count / MAX_SELECTIONS) * 100;

  document.getElementById("selectedCount").textContent = count;
  document.getElementById("progressFill").style.width = progress + "%";
  document.getElementById("registerBtn").disabled = count !== MAX_SELECTIONS;

  // Update card visuals
  document.querySelectorAll(".day-card").forEach((card) => {
    const dayId = card.getAttribute("data-day");
    if (selectedDays.includes(dayId)) {
      card.classList.add("selected");
    } else {
      card.classList.remove("selected");
    }
  });

  clearAlert();
}

function showAlert(message) {
  const alertContainer = document.getElementById("alertContainer");
  alertContainer.innerHTML = `
                <div class="alert-banner">
                    <i class="fas fa-info-circle alert-icon"></i>
                    <div class="alert-text">${message}</div>
                </div>
            `;
}

function clearAlert() {
  document.getElementById("alertContainer").innerHTML = "";
}

function updateAvailableSlots() {
  const remaining = MAX_BOOKINGS - bookings.total;
  const countElement = document.getElementById("availableCount");
  const startBtn = document.getElementById("startBtn");

  countElement.textContent = remaining;

  if (remaining <= 0) {
    startBtn.disabled = true;
    startBtn.innerHTML = '<i class="fas fa-times-circle"></i> Bookings Full';

    // Show empty state on screen 1
    const content = document.querySelector("#screen1 .content");
    const statsGrid = content.querySelector(".stats-grid");
    if (statsGrid) {
      statsGrid.style.display = "none";
      content.querySelector(".info-cards").style.display = "none";

      const emptyState = document.createElement("div");
      emptyState.className = "empty-state";
      emptyState.innerHTML = `
                        <div class="empty-icon">
                            <i class="fas fa-calendar-times"></i>
                        </div>
                        <div class="empty-title">No Availability</div>
                        <div class="empty-text">All booking slots for this week are fully booked.</div>
                    `;
      content.insertBefore(emptyState, startBtn);
    }
  }
}

function goToScreen2() {
  if (bookings.total >= MAX_BOOKINGS) {
    return;
  }

  selectedDays = [];
  document.getElementById("screen1").classList.remove("active");
  document.getElementById("screen2").classList.add("active");
  renderDays();
  updateSelectionUI();
}

function goToScreen1() {
  selectedDays = [];
  document.getElementById("screen2").classList.remove("active");
  document.getElementById("screen1").classList.add("active");
  clearAlert();
}

function registerBooking() {
  if (selectedDays.length !== MAX_SELECTIONS) {
    showAlert("Please select exactly 3 days to continue.");
    return;
  }

  if (bookings.total >= MAX_BOOKINGS) {
    showAlert("Sorry, maximum bookings reached for this week!");
    return;
  }

  selectedDays.forEach((dayId) => {
    bookings.days[dayId]++;
  });
  bookings.total++;

  document.getElementById("screen2").classList.remove("active");
  document.getElementById("successScreen").classList.add("active");

  updateAvailableSlots();
  selectedDays = [];
}

function resetApp() {
  document.getElementById("successScreen").classList.remove("active");
  document.getElementById("screen1").classList.add("active");
}

updateAvailableSlots();
