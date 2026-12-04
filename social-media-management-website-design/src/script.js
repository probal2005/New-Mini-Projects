 // Initialize AOS
        document.addEventListener('DOMContentLoaded', function() {
            AOS.init({
                duration: 800,
                once: true
            });
            feather.replace();

            // Animate hero section
            gsap.from(".hero-text", {
                duration: 1,
                y: 30,
                opacity: 0,
                stagger: 0.2
            });

            // Mobile menu toggle
            const menuBtn = document.getElementById('menu-btn');
            const mobileMenu = document.getElementById('mobile-menu');
            
            menuBtn.addEventListener('click', () => {
                mobileMenu.classList.toggle('hidden');
            });

            // Sticky header
            const header = document.querySelector('header');
            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) {
                    header.classList.add('bg-white/95', 'shadow-md');
                } else {
                    header.classList.remove('bg-white/95', 'shadow-md');
                }
            });
        });