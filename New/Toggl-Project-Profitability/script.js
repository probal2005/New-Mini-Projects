
document.addEventListener("DOMContentLoaded", function () {
    const dashboard = document.querySelector(".project-profitability");
    const replayButton = document.querySelector(".js-replay");

    let replayTimeout;

    // Start the graph animation automatically
    dashboard.classList.add("active");

    // Replay the animation
    replayButton.addEventListener("click", function () {
        clearTimeout(replayTimeout);

        dashboard.classList.remove("active");

        // Reset CSS transitions and animations
        void dashboard.offsetWidth;

        replayTimeout = setTimeout(function () {
            dashboard.classList.add("active");
        }, 500);
    });
});
