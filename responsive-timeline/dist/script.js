const container = document.querySelector('.timeline-container');

    container.addEventListener('wheel', (evt) => {
        // Check if we are in desktop view (horizontal mode)
        // The breakpoint 900px matches your CSS media query
        if (window.innerWidth > 900) {
            // Prevent the default vertical scroll
            evt.preventDefault();
            
            // Scroll horizontally by the amount the user scrolled vertically
            // 'evt.deltaY' is the vertical scroll amount
            container.scrollLeft += evt.deltaY;
        }
    });