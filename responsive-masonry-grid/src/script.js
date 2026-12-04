 // Function to calculate and set the height of grid items
        function resizeGridItems() {
            const grid = document.querySelector('.masonry-grid');
            const rowHeight = parseInt(window.getComputedStyle(grid).getPropertyValue('grid-auto-rows'));
            const rowGap = parseInt(window.getComputedStyle(grid).getPropertyValue('grid-row-gap'));

            const items = document.querySelectorAll('.grid-item');
            items.forEach(item => {
                const content = item.querySelector('img');
                const rowSpan = Math.ceil((content.getBoundingClientRect().height + item.querySelector('.item-content').getBoundingClientRect().height + rowGap) / (rowHeight + rowGap));
                item.style.gridRowEnd = `span ${rowSpan}`;
            });
        }

        // Initial load and resize handling
        window.onload = resizeGridItems;
        window.addEventListener('resize', resizeGridItems);
        // Handle dynamic image loading
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.addEventListener('load', resizeGridItems);
        });