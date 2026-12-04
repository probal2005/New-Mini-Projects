const seatConfig = {
  rows: 30,
  seatsPerRow: 6,
  exitRows: [10, 11,29,30],
  soldOutSeats: ["3A", "5F", "12C", "15D", "20B"],
  prices: {
    standard: 49.99,
    exitRow: 69.99,
    frontCabin: 59.99
  }
};

const selectedSeats = new Set();

function generateSeatLabel(row, seatIndex) {
  return `${row}${String.fromCharCode(65 + seatIndex)}`;
}

function getSeatPrice(row) {
  if (seatConfig.exitRows.includes(row)) return seatConfig.prices.exitRow;
  if (row <= 5) return seatConfig.prices.frontCabin;
  return seatConfig.prices.standard;
}

function createSeatButton(row, seatIndex) {
  const seatLabel = generateSeatLabel(row, seatIndex);
  const isExitRow = seatConfig.exitRows.includes(row);
  const isSoldOut = seatConfig.soldOutSeats.includes(seatLabel);
  const price = getSeatPrice(row);

  const seat = document.createElement("button");
  seat.className = `
                w-12 h-12 rounded-lg transform transition-all duration-200 
                flex flex-col items-center justify-center
                border-2 shadow-sm hover:shadow-md
                ${
                  isSoldOut
                    ? "bg-red-100 border-red-200 cursor-not-allowed"
                    : isExitRow
                    ? "bg-emerald-100 border-emerald-200 hover:bg-emerald-200"
                    : "bg-gray-100 border-gray-300 hover:bg-gray-200"
                } relative group
            `;
  seat.disabled = isSoldOut;
  seat.dataset.seat = seatLabel;
  seat.dataset.price = price;

  // Seat number
  const seatNumber = document.createElement("div");
  seatNumber.className = "text-xs font-semibold text-gray-700";
  seatNumber.textContent = seatLabel;
  seat.appendChild(seatNumber);

  // Price
  const seatPrice = document.createElement("div");
  seatPrice.className = "text-[10px] text-gray-600";
  seatPrice.textContent = `$${price}`;
  seat.appendChild(seatPrice);

  seat.addEventListener("click", () => toggleSeatSelection(seat));
  return seat;
}

function createSeatRow(rowNum) {
  const row = document.createElement("div");
  const maxWidth = 90;
  const minWidth = 70;
  const progress = rowNum / seatConfig.rows;
  const currentWidth = maxWidth - (maxWidth - minWidth) * progress;

  row.className = "flex gap-2 justify-center mb-2";
  row.style.width = `${currentWidth}%`;
  row.style.margin = "0 auto";

  // Row number
  const rowLabel = document.createElement("div");
  rowLabel.className =
    "w-6 flex items-center justify-center text-xs font-medium text-gray-500";
  rowLabel.textContent = rowNum;
  row.appendChild(rowLabel);

  // Left side (ABC)
  const leftSide = document.createElement("div");
  leftSide.className = "flex gap-1";
  for (let i = 0; i < 3; i++) {
    leftSide.appendChild(createSeatButton(rowNum, i));
  }
  row.appendChild(leftSide);

  // Aisle
  const aisle = document.createElement("div");
  aisle.className = "w-6";
  row.appendChild(aisle);

  // Right side (DEF)
  const rightSide = document.createElement("div");
  rightSide.className = "flex gap-1";
  for (let i = 3; i < 6; i++) {
    rightSide.appendChild(createSeatButton(rowNum, i));
  }
  row.appendChild(rightSide);

  return row;
}

function toggleSeatSelection(seatButton) {
  const seatLabel = seatButton.dataset.seat;

  if (selectedSeats.has(seatLabel)) {
    selectedSeats.delete(seatLabel);
    seatButton.classList.remove("bg-blue-500", "border-blue-600");
    seatButton.classList.add("bg-gray-100", "border-gray-300");
  } else {
    selectedSeats.add(seatLabel);
    seatButton.classList.remove("bg-gray-100", "border-gray-300");
    seatButton.classList.add("bg-blue-500", "border-blue-600");
  }

  updateSelectionSummary();
}

function createSelectionSummary() {
  if (selectedSeats.size === 0) {
    return `
                    <div class="flex flex-col">
                        <h2 class="text-lg font-bold text-gray-800 mb-2">Your Selection</h2>
                        <p class="text-gray-500">No seats selected</p>
                        <button class="w-full mt-4 bg-gray-400 text-white py-2 px-4 rounded-xl text-sm font-semibold cursor-not-allowed" disabled>
                            Continue to Payment
                        </button>
                    </div>
                `;
  }

  let total = 0;
  let seatsHtml = '<div class="space-y-2">';

  selectedSeats.forEach((seat) => {
    const seatButton = document.querySelector(`button[data-seat="${seat}"]`);
    const price = parseFloat(seatButton.dataset.price);
    total += price;

    seatsHtml += `
                    <div class="flex justify-between items-center bg-gray-50 rounded-lg p-2">
                        <span class="text-sm font-medium text-gray-700">Seat ${seat}</span>
                        <span class="text-sm text-gray-600">$${price.toFixed(
                          2
                        )}</span>
                    </div>
                `;
  });

  seatsHtml += "</div>";

  return `
                <div class="flex flex-col">
                    <div class="lg:block">
                        <h2 class="text-lg font-bold text-gray-800 mb-2">Your Selection</h2>
                        ${seatsHtml}
                    </div>
                    <div class="border-t border-gray-200 mt-3 pt-3">
                        <div class="flex justify-between items-center mb-4">
                            <span class="font-semibold text-gray-800">Total</span>
                            <span class="font-bold text-gray-800">$${total.toFixed(
                              2
                            )}</span>
                        </div>
                        <button onclick="confirmSelection()" class="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-xl text-sm font-semibold transition-colors">
                            Continue to Payment
                        </button>
                    </div>
                </div>
            `;
}

function updateSelectionSummary() {
  const desktopSummary = document.getElementById("selectionSummaryDesktop");
  desktopSummary.innerHTML = createSelectionSummary();

  const mobileSummary = document.getElementById("selectionSummaryMobile");
  mobileSummary.innerHTML = createSelectionSummary();

  const mobileSummaryContainer = document.getElementById("mobileSummary");
  mobileSummaryContainer.classList.toggle(
    "translate-y-full",
    selectedSeats.size === 0
  );
}

function confirmSelection() {
  const seats = Array.from(selectedSeats).join(", ");
  alert(`Proceeding to payment for seats: ${seats}`);
}

const seatMap = document.getElementById("seatMap");
for (let row = 1; row <= seatConfig.rows; row++) {
  seatMap.appendChild(createSeatRow(row));
}

updateSelectionSummary();

window.addEventListener("resize", () => {
  const isMobile = window.innerWidth < 1024;
  const mainContent = document.querySelector("main");
  mainContent.style.paddingBottom = isMobile ? "180px" : "0";
});

window.dispatchEvent(new Event("resize"));
