const titles = document.querySelectorAll(".accordion-title");

titles.forEach((title) => {
  title.addEventListener("click", () => {
    const content = title.nextElementSibling;
    const isOpen = content.classList.contains("open");

    document
      .querySelectorAll(".accordion-content")
      .forEach((c) => c.classList.remove("open"));
    document
      .querySelectorAll(".accordion-title")
      .forEach((t) => t.classList.remove("active"));

    if (!isOpen) {
      content.classList.add("open");
      title.classList.add("active");
    }
  });
});
