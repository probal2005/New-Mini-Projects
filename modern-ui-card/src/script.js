 const lightImg = document.getElementById('lightImg');
    const darkImg = document.getElementById('darkImg');
    const container = lightImg.parentElement;

    container.addEventListener('mouseenter', function() {
        lightImg.style.opacity = '0';
        darkImg.style.opacity = '1';
    });

    container.addEventListener('mouseleave', function() {
        lightImg.style.opacity = '1';
        darkImg.style.opacity = '0';
    });