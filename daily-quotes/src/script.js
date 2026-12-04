const quoteText = document.querySelector(".quote-text");
const quoteAuthor = document.querySelector(".quote-author");
const quoteElement = document.querySelector(".quote");
const loadingElement = document.querySelector(".loading");

async function getNewQuote() {
  quoteElement.classList.remove("active");
  loadingElement.style.display = "block";

  try {
    const response = await fetch("https://api.quotable.io/random");
    const data = await response.json();

    setTimeout(() => {
      quoteText.textContent = data.content;
      quoteAuthor.textContent = `— ${data.author}`;

      loadingElement.style.display = "none";
      quoteElement.classList.add("active");
    }, 500);
  } catch (error) {
    console.error("Error fetching quote:", error);
    quoteText.textContent =
      "Wisdom arrives in unexpected moments. Please try again.";
    quoteAuthor.textContent = "— Life";
    loadingElement.style.display = "none";
    quoteElement.classList.add("active");
  }
}

function startAutoChange() {
  getNewQuote();
  setInterval(getNewQuote, 20000);
}

document.addEventListener("DOMContentLoaded", startAutoChange);
