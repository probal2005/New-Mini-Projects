       // Initialize Three.js scene
        let renderer, scene, camera;
        
        function init() {
            // Scene setup
            scene = new THREE.Scene();
            camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
            
            // Get container dimensions
            const container = document.querySelector('.canvas-container');
            const width = container.clientWidth;
            const height = container.clientHeight;
            
            // Initialize renderer
            renderer = new THREE.WebGLRenderer({
                canvas: document.getElementById('brain-canvas'),
                alpha: true,
                antialias: true
            });
            renderer.setSize(width, height);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            
            // Set camera position
            camera.position.z = 5;

            // Create particles
            const brainParticles = new THREE.BufferGeometry();
            const particleCount = 2000;
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);

            for(let i = 0; i < particleCount * 3; i += 3) {
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.random() * Math.PI;
                const r = 2 + Math.random() * Math.sin(phi) * 0.5;

                positions[i] = r * Math.sin(phi) * Math.cos(theta);
                positions[i + 1] = r * Math.cos(phi);
                positions[i + 2] = r * Math.sin(phi) * Math.sin(theta);

                if (Math.random() > 0.5) {
                    colors[i] = 1;     // Pink
                    colors[i + 1] = 0;
                    colors[i + 2] = 1;
                } else {
                    colors[i] = 0;     // Cyan
                    colors[i + 1] = 1;
                    colors[i + 2] = 1;
                }
            }

            brainParticles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            brainParticles.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const particleMaterial = new THREE.PointsMaterial({
                size: 0.05,
                vertexColors: true
            });

            const particleSystem = new THREE.Points(brainParticles, particleMaterial);
            scene.add(particleSystem);

            // Animation function
            function animate() {
                requestAnimationFrame(animate);

                particleSystem.rotation.y += 0.005;
                particleSystem.rotation.x += 0.002;

                const time = Date.now() * 0.001;
                particleSystem.scale.x = 1 + Math.sin(time) * 0.1;
                particleSystem.scale.y = 1 + Math.sin(time) * 0.1;
                particleSystem.scale.z = 1 + Math.sin(time) * 0.1;

                renderer.render(scene, camera);
            }

            // Start animation
            animate();
        }

        // Handle window resize
        function onWindowResize() {
            const container = document.querySelector('.canvas-container');
            const width = container.clientWidth;
            const height = container.clientHeight;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        }

      
        // Add event listeners
        window.addEventListener('resize', onWindowResize);
        window.addEventListener('load', init);
        
        // GSAP Animations
        gsap.from("h1", {
            duration: 2,
            opacity: 0,
            y: 100,
            ease: "power4.out"
        });

        gsap.from(".cyber-card", {
            duration: 1,
            opacity: 1,
            y: 50,
            stagger: 0.2,
            ease: "back.out(1.7)"
        });