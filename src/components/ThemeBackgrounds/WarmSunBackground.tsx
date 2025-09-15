import React, { useEffect, useRef } from 'react';

interface Sun {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  life: number;
  maxLife: number;
  pulsePhase: number;
  pulseSpeed: number;
  glowIntensity: number;
}

const WarmSunBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const warmColors = [
    '#F59E0B', '#F97316', '#FBBF24', '#FCD34D', '#FDE68A',
    '#FEF3C7', '#FFD700', '#FFA500', '#FF8C00', '#FF7F00'
  ];

  const drawSun = (ctx: CanvasRenderingContext2D, sun: Sun) => {
    ctx.save();
    ctx.translate(sun.x, sun.y);
    ctx.rotate(sun.rotation);
    ctx.globalAlpha = sun.opacity;

    // Draw glow effect
    const glowGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, sun.size * 2);
    glowGradient.addColorStop(0, sun.glowIntensity > 0.5 ? '#FFD700' : '#F59E0B');
    glowGradient.addColorStop(0.7, sun.glowIntensity > 0.5 ? '#F59E0B' : '#F97316');
    glowGradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = glowGradient;
    ctx.beginPath();
    ctx.arc(0, 0, sun.size * 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw main sun circle
    const sunGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, sun.size);
    sunGradient.addColorStop(0, '#FFD700');
    sunGradient.addColorStop(0.6, '#F59E0B');
    sunGradient.addColorStop(1, '#F97316');
    
    ctx.fillStyle = sunGradient;
    ctx.beginPath();
    ctx.arc(0, 0, sun.size, 0, Math.PI * 2);
    ctx.fill();

    // Draw sun rays
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const rayLength = sun.size * 1.5;
      const startX = Math.cos(angle) * sun.size;
      const startY = Math.sin(angle) * sun.size;
      const endX = Math.cos(angle) * rayLength;
      const endY = Math.sin(angle) * rayLength;
      
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }

    // Draw sun face (optional cute detail)
    if (sun.size > 15) {
      ctx.fillStyle = '#92400E';
      ctx.beginPath();
      ctx.arc(-sun.size * 0.3, -sun.size * 0.3, sun.size * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(sun.size * 0.3, -sun.size * 0.3, sun.size * 0.1, 0, Math.PI * 2);
      ctx.fill();
      
      // Smile
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, sun.size * 0.1, sun.size * 0.4, 0, Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let suns: Sun[] = [];
    let time = 0;

    const createSun = (): Sun => {
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.05,
        vy: (Math.random() - 0.5) * 0.05,
        size: Math.random() * 20 + 10,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.001,
        opacity: Math.random() * 0.7 + 0.3,
        life: 0,
        maxLife: Math.random() * 8000 + 6000,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: Math.random() * 0.001 + 0.0005,
        glowIntensity: Math.random()
      };
    };

    const initSuns = () => {
      suns = [];
      for (let i = 0; i < 12; i++) {
        suns.push(createSun());
      }
    };

    const updateSuns = () => {
      time += 0.016;
      
      suns.forEach(sun => {
        sun.life++;
        
        // Update position
        sun.x += sun.vx;
        sun.y += sun.vy;
        
        // Gentle floating motion
        sun.vy += Math.sin(time * 0.1 + sun.life * 0.001) * 0.001;
        sun.vx += Math.cos(time * 0.08 + sun.life * 0.0008) * 0.0008;
        
        // Update rotation
        sun.rotation += sun.rotationSpeed;
        
        // Update pulse (but keep size constant)
        sun.pulsePhase += sun.pulseSpeed;
        
        // Update glow intensity (very subtle)
        sun.glowIntensity = 0.7 + Math.sin(sun.pulsePhase * 0.3) * 0.1;
        
        // Wrap around edges
        if (sun.x < -sun.size * 2) sun.x = canvas.width + sun.size * 2;
        if (sun.x > canvas.width + sun.size * 2) sun.x = -sun.size * 2;
        if (sun.y < -sun.size * 2) sun.y = canvas.height + sun.size * 2;
        if (sun.y > canvas.height + sun.size * 2) sun.y = -sun.size * 2;
        
        // Update opacity with very gentle pulsing
        sun.opacity = Math.max(0.4, 0.7 + Math.sin(sun.life * 0.0003) * 0.08);
        
        // Reset if life is over
        if (sun.life > sun.maxLife) {
          const newSun = createSun();
          Object.assign(sun, newSun);
        }
      });
    };

    const drawSuns = () => {
      suns.forEach(sun => {
        drawSun(ctx, sun);
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Add warm background gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(255, 251, 235, 0.1)');
      gradient.addColorStop(0.5, 'rgba(254, 243, 199, 0.15)');
      gradient.addColorStop(1, 'rgba(245, 158, 11, 0.1)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Add some warm particles (very slow)
      ctx.fillStyle = 'rgba(245, 158, 11, 0.03)';
      for (let i = 0; i < 10; i++) {
        const x = (time * 0.5 + i * 200) % (canvas.width + 50) - 25;
        const y = Math.sin(time * 0.05 + i) * 10 + canvas.height / 2;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      
      updateSuns();
      drawSuns();
      
      animationId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initSuns();
    };

    // Initialize
    handleResize();
    initSuns();
    animate();

    // Event listeners
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
};

export default WarmSunBackground;
