// Sample parking data
const parkingData = [
  {
    id: 1,
    name: "Central Park",
    type: "free",
    status: "available",
    spots: 12,
    hours: "24/7",
    location: "central park location"
  },
  {
    id: 2,
    name: "Downtown Plaza",
    type: "paid",
    status: "full",
    spots: 0,
    hours: "6AM - 10PM",
    location: "downtown location"
  },
  {
    id: 3,
    name: "Mall Parking",
    type: "paid",
    status: "available",
    spots: 25,
    hours: "8AM - 11PM",
    location: "mall location"
  },
  {
    id: 4,
    name: "Beach Side",
    type: "free",
    status: "available",
    spots: 15,
    hours: "24/7",
    location: "beach location"
  }
];

// Initialize filters state
const filters = {
  payment: {
    paid: true,
    free: true
  },
  availability: {
    available: true,
    full: false
  }
};

// DOM Elements
document.addEventListener("DOMContentLoaded", function () {
  const parkingList = document.querySelector(".parking-list");
  const searchInput = document.querySelector(".search-input");
  const notification = document.getElementById("notification");

  // Initialize parking spots
  function initializeParkingSpots() {
    parkingList.innerHTML = parkingData
      .map((spot) => createParkingSpotHTML(spot))
      .join("");
  }

  // Create HTML for parking spot
  function createParkingSpotHTML(spot) {
    return `
                    <div class="parking-spot" data-id="${
                      spot.id
                    }" data-type="${spot.type}" data-status="${spot.status}">
                        <div class="status-icon ${spot.status}">
                            <i class="fas fa-car"></i>
                        </div>
                        <div class="spot-info">
                            <div class="spot-header">
                                <div class="spot-name">${spot.name}</div>
                                <div class="payment-badge ${spot.type}">
                                    <i class="fas ${
                                      spot.type === "free"
                                        ? "fa-ticket"
                                        : "fa-coins"
                                    }"></i>
                                    ${
                                      spot.type.charAt(0).toUpperCase() +
                                      spot.type.slice(1)
                                    }
                                </div>
                            </div>
                            <div class="spot-details">
                                <div class="spot-detail">
                                    <i class="fas ${
                                      spot.spots > 0 ? "fa-car-side" : "fa-ban"
                                    }"></i>
                                    ${
                                      spot.spots > 0
                                        ? `${spot.spots} spots`
                                        : "Full"
                                    }
                                </div>
                                <div class="spot-detail">
                                    <i class="fas fa-clock"></i>
                                    ${spot.hours}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
  }

  // Filter spots based on current filters and search
  function filterSpots() {
    const searchTerm = searchInput.value.toLowerCase();
    let visibleCount = 0;

    document.querySelectorAll(".parking-spot").forEach((spot) => {
      const type = spot.dataset.type;
      const status = spot.dataset.status;
      const name = spot.querySelector(".spot-name").textContent.toLowerCase();
      const matchesSearch = name.includes(searchTerm);
      const matchesFilters =
        filters.payment[type] &&
        ((status === "available" && filters.availability.available) ||
          (status === "full" && filters.availability.full));

      if (matchesFilters && matchesSearch) {
        spot.classList.remove("hidden");
        visibleCount++;
      } else {
        spot.classList.add("hidden");
      }
    });

    // Toggle empty state
    const emptyState = document.querySelector(".empty-state");
    if (visibleCount === 0) {
      emptyState.classList.add("visible");
    } else {
      emptyState.classList.remove("visible");
    }
  }

  // Show notification
  function showNotification(message) {
    notification.textContent = message;
    notification.classList.add("visible");
    setTimeout(() => {
      notification.classList.remove("visible");
    }, 2000);
  }

  // Toggle filter and update UI
  function toggleFilter(type, value) {
    filters[type][value] = !filters[type][value];
    document
      .querySelector(`[data-filter="${type}-${value}"]`)
      .classList.toggle("active");
    filterSpots();
    showNotification(
      `${value.charAt(0).toUpperCase() + value.slice(1)} parking ${
        filters[type][value] ? "shown" : "hidden"
      }`
    );
  }

  // Initialize event listeners
  function initializeEventListeners() {
    // Payment type filters
    document.querySelectorAll('[data-filter^="payment-"]').forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.filter.split("-")[1];
        toggleFilter("payment", value);
      });
    });

    // Availability filters
    document
      .querySelectorAll('[data-filter^="availability-"]')
      .forEach((button) => {
        button.addEventListener("click", () => {
          const value = button.dataset.filter.split("-")[1];
          toggleFilter("availability", value);
        });
      });

    // Search
    searchInput.addEventListener("input", filterSpots);

    // Parking spot click
    parkingList.addEventListener("click", (e) => {
      const spot = e.target.closest(".parking-spot");
      if (spot) {
        const spotName = spot.querySelector(".spot-name").textContent;
        showNotification(`Selected: ${spotName}`);
      }
    });
  }

  // Initialize the app
  initializeParkingSpots();
  initializeEventListeners();
  filterSpots();
});
