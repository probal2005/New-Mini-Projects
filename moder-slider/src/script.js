const sliderData = [
  {
    image:
      "https://www.lot.com/content/dam/lot/lot-com/destination-photos/japonia/Tokyo-5%20.coreimg.jpg/1723628368208/Tokyo-5%20.jpg",
    text: "Mystic Waterfall"
  },
  {
    image:
      "https://assets.tripsmiths.com/images/listing/527440-shutterstock-1513825088.jpg",
    text: "Zen Garden"
  },
  {
    image:
      "https://upload.wikimedia.org/wikipedia/commons/0/0e/Kinkaku-ji_the_Golden_Temple_in_Kyoto_overlooking_the_lake_-_high_rez.JPG",
    text: "Temple of Tranquility"
  },
  {
    image:
      "https://www.kuonitumlare.com/documents/621599/1210980/Japan_banner.jpg",
    text: "Seigantoji Pagoda"
  }
];

const cardTrack = document.getElementById("card-track");
const fullscreenBg = document.getElementById("fullscreen-bg");
const fullscreenText = document.getElementById("fullscreen-text");
let activeIndex = 0;
let cards = [];

// Create cards from JSON
sliderData.forEach((item, index) => {
  const card = document.createElement("div");
  card.classList.add("card");
  card.style.animationDelay = `${index * 0.1}s`;

  const img = document.createElement("img");
  img.src = item.image;

  const text = document.createElement("div");
  text.className = "card-text";
  text.innerText = item.text;

  card.appendChild(img);
  card.appendChild(text);
  cardTrack.appendChild(card);
  cards.push(card);

  // Click to activate
  card.addEventListener("click", () => {
    activeIndex = index;
    updateActiveCard();
    scrollToCard(index);
  });
});

function updateActiveCard() {
  cards.forEach((card, i) => {
    card.classList.toggle("active", i === activeIndex);
  });

  fullscreenBg.style.backgroundImage = `url(${sliderData[activeIndex].image})`;
  fullscreenText.innerText = sliderData[activeIndex].text;
}

function scrollToCard(index) {
  const cardWidth = cards[0].offsetWidth + 16;
  const scrollX = cardWidth * index;
  cardTrack.scrollTo({ left: scrollX, behavior: "smooth" });
}

document.getElementById("nav-left").addEventListener("click", () => {
  activeIndex = (activeIndex - 1 + sliderData.length) % sliderData.length;
  updateActiveCard();
  scrollToCard(activeIndex);
});

document.getElementById("nav-right").addEventListener("click", () => {
  activeIndex = (activeIndex + 1) % sliderData.length;
  updateActiveCard();
  scrollToCard(activeIndex);
});

// Initialize
updateActiveCard();

// Load icons
lucide.createIcons();
