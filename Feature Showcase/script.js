
$(document).ready(function () {
    const $wrapper = $(".mobile__wrapper__outer");
    let replayTimeout;

    // Start animation automatically
    setTimeout(function () {
        $wrapper.addClass("active");
    }, 200);

    // Replay animation
    $(".js-replay").on("click", function () {
        clearTimeout(replayTimeout);

        $wrapper.removeClass("active");

        // Force browser to restart CSS animations
        void $wrapper[0].offsetWidth;

        replayTimeout = setTimeout(function () {
            $wrapper.addClass("active");
        }, 500);
    });
});
