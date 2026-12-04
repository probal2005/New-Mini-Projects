  const canvas = document.getElementById("clock");
    const ctx = canvas.getContext("2d");
    const radius = canvas.width / 2;
    ctx.translate(radius, radius);
    const clockRadius = radius * 0.9;

    function drawClock() {
      ctx.clearRect(-radius, -radius, canvas.width, canvas.height);
      drawFace(ctx, clockRadius);
      drawHourMarkers(ctx, clockRadius);
      drawNumbers(ctx, clockRadius);
      drawHands(ctx, clockRadius);
      drawBrandName(ctx, clockRadius);
      drawCenterDot(ctx);
      requestAnimationFrame(drawClock);
    }

    function drawFace(ctx, radius) {
      // Outer ring with subtle gradient
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, 2 * Math.PI);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, '#1a1a1a');
      gradient.addColorStop(0.7, '#141414');
      gradient.addColorStop(1, '#0a0a0a');
      ctx.fillStyle = gradient;
      ctx.fill();

      // Subtle inner ring
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.95, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    function drawHourMarkers(ctx, radius) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 2;
      
      for (let i = 0; i < 12; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 6);
        
        // Major hour markers
        ctx.beginPath();
        ctx.moveTo(0, -radius * 0.85);
        ctx.lineTo(0, -radius * 0.75);
        ctx.stroke();
        
        ctx.restore();
      }
      
      // Minute markers
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 0.5;
      
      for (let i = 0; i < 60; i++) {
        if (i % 5 !== 0) { // Skip hour positions
          ctx.save();
          ctx.rotate(i * Math.PI / 30);
          
          ctx.beginPath();
          ctx.moveTo(0, -radius * 0.82);
          ctx.lineTo(0, -radius * 0.78);
          ctx.stroke();
          
          ctx.restore();
        }
      }
      
      ctx.restore();
    }

    function drawNumbers(ctx, radius) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = `${radius * 0.14}px 'Playfair Display', serif`;
      ctx.fontWeight = '400';
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      
      const romanNumerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6 - Math.PI / 2;
        const x = radius * 0.60 * Math.cos(angle);
        const y = radius * 0.60 * Math.sin(angle);
        
        ctx.save();
        ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';
        ctx.shadowBlur = 2;
        ctx.fillText(romanNumerals[i], x, y);
        ctx.restore();
      }
    }

    function drawHands(ctx, radius) {
      const now = new Date();
      const ms = now.getMilliseconds();
      const sec = now.getSeconds() + ms / 1000;
      const min = now.getMinutes() + sec / 60;
      const hr = now.getHours() % 12 + min / 60;

      // Hour hand
      drawHand(ctx, (hr * Math.PI / 6) - Math.PI / 2, radius * 0.4, radius * 0.02, 'rgba(255, 255, 255, 0.9)');
      
      // Minute hand
      drawHand(ctx, (min * Math.PI / 30) - Math.PI / 2, radius * 0.6, radius * 0.015, 'rgba(255, 255, 255, 0.95)');
      
      // Second hand
      drawSecondHand(ctx, (sec * Math.PI / 30) - Math.PI / 2, radius);
    }

    function drawHand(ctx, angle, length, width, color) {
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.shadowColor = color;
      ctx.shadowBlur = 3;
      
      // Hand body
      ctx.beginPath();
      ctx.moveTo(0, width);
      ctx.lineTo(length * 0.8, 0);
      ctx.lineTo(0, -width);
      ctx.lineTo(-length * 0.2, 0);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      
      // Refined tip
      ctx.beginPath();
      ctx.moveTo(length * 0.8, 0);
      ctx.lineTo(length, 0);
      ctx.stroke();
      
      ctx.restore();
    }

    function drawSecondHand(ctx, angle, radius) {
      ctx.save();
      ctx.rotate(angle);
      
      // Second hand body
      ctx.strokeStyle = 'rgba(220, 53, 69, 0.9)';
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(220, 53, 69, 0.5)';
      ctx.shadowBlur = 4;
      
      ctx.beginPath();
      ctx.moveTo(0, -radius * 0.1);
      ctx.lineTo(0, -radius * 0.8);
      ctx.stroke();
      
      // Second hand tip
      ctx.fillStyle = 'rgba(220, 53, 69, 0.9)';
      ctx.beginPath();
      ctx.arc(0, -radius * 0.8, 2, 0, 2 * Math.PI);
      ctx.fill();
      
      ctx.restore();
    }

    function drawCenterDot(ctx) {
      // Outer ring
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
      ctx.shadowBlur = 6;
      ctx.fill();
      
      // Inner dot
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(220, 53, 69, 0.9)';
      ctx.shadowColor = 'rgba(220, 53, 69, 0.5)';
      ctx.shadowBlur = 4;
      ctx.fill();
    }

    function drawBrandName(ctx, radius) {
      // Brand name
      ctx.font = `${radius * 0.06}px 'Montserrat', sans-serif`;
      ctx.fontWeight = '300';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.letterSpacing = '0.1em';
      
      ctx.save();
      ctx.shadowColor = 'rgba(255, 255, 255, 0.2)';
      ctx.shadowBlur = 2;
      ctx.fillText("S O H A R A B", 0, -radius * 0.35);
      ctx.restore();
      
      // Luxury tagline
      ctx.font = `${radius * 0.035}px 'Montserrat', sans-serif`;
      ctx.fontWeight = '200';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillText("LUXURY TIMEPIECE", 0, radius * 0.45);
      
      // Decorative elements
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.15, -radius * 0.28);
      ctx.lineTo(radius * 0.15, -radius * 0.28);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(-radius * 0.1, radius * 0.38);
      ctx.lineTo(radius * 0.1, radius * 0.38);
      ctx.stroke();
    }

    drawClock();