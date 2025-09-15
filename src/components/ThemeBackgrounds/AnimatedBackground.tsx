import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

interface AnimatedBackgroundProps {
  children?: React.ReactNode;
}

const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({ children }) => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Particle[] = [];
    let mouse = { x: 0, y: 0 };

    // Particle class
    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      opacity: number;
      shape: 'circle' | 'square' | 'triangle' | 'spiral';
      rotation: number;
      rotationSpeed: number;
      life: number;
      maxLife: number;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.size = Math.random() * 4 + 2;
        this.color = this.getRandomColor();
        this.opacity = Math.random() * 0.5 + 0.2;
        this.shape = this.getRandomShape();
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.1;
        this.life = 0;
        this.maxLife = Math.random() * 300 + 200;
      }

      getRandomColor(): string {
        const colors = {
          dark: ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B'],
          light: ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B'],
          neon: ['#00F5FF', '#FF00FF', '#00FF88', '#FFAA00', '#FF0066'],
          ocean: ['#06B6D4', '#16BDCA', '#00BCD4', '#80DEEA', '#B2DFDB'],
          forest: ['#22C55E', '#84CC16', '#10B981', '#86EFAC', '#D1FAE5'],
          sunset: ['#F97316', '#FBBF24', '#FED7AA', '#FFF7ED', '#F59E0B'],
          candy: ['#FF6B9D', '#FFB6C1', '#FF69B4', '#FFD700', '#FF1493'],
          space: ['#8B5CF6', '#A78BFA', '#C4B5FD', '#E0E7FF', '#F3F4F6'],
          rainbow: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'],
          vintage: ['#8B4513', '#D2691E', '#CD853F', '#DEB887', '#F5DEB3'],
          'liquid-ether': ['#00D4FF', '#FF00FF', '#00FF88', '#FFD700', '#FF4444']
        };
        
        const themeColors = colors[theme as keyof typeof colors] || colors.dark;
        return themeColors[Math.floor(Math.random() * themeColors.length)];
      }

      getRandomShape(): 'circle' | 'square' | 'triangle' | 'spiral' {
        const shapes = ['circle', 'square', 'triangle', 'spiral'];
        return shapes[Math.floor(Math.random() * shapes.length)] as any;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        this.life++;

        // Bounce off edges
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        // Keep particles in bounds
        this.x = Math.max(0, Math.min(canvas.width, this.x));
        this.y = Math.max(0, Math.min(canvas.height, this.y));

        // Fade out over time
        this.opacity = Math.max(0, 0.7 - (this.life / this.maxLife) * 0.5);

        // Reset if life is over
        if (this.life > this.maxLife) {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
          this.life = 0;
          this.opacity = Math.random() * 0.5 + 0.2;
        }
      }

      draw() {
        if (!ctx) return;

        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = this.color;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        switch (this.shape) {
          case 'circle':
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
            break;
          
          case 'square':
            ctx.fillRect(-this.size, -this.size, this.size * 2, this.size * 2);
            break;
          
          case 'triangle':
            ctx.beginPath();
            ctx.moveTo(0, -this.size);
            ctx.lineTo(-this.size, this.size);
            ctx.lineTo(this.size, this.size);
            ctx.closePath();
            ctx.fill();
            break;
          
          case 'spiral':
            ctx.beginPath();
            for (let i = 0; i < Math.PI * 4; i += 0.1) {
              const radius = (i / (Math.PI * 4)) * this.size;
              const x = Math.cos(i) * radius;
              const y = Math.sin(i) * radius;
              if (i === 0) {
                ctx.moveTo(x, y);
              } else {
                ctx.lineTo(x, y);
              }
            }
            ctx.stroke();
            break;
        }

        ctx.restore();
      }
    }

    // Initialize particles
    const initParticles = () => {
      particles = [];
      const particleCount = getParticleCount();
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    };

    const getParticleCount = () => {
      const counts = {
        dark: 20,
        light: 15,
        neon: 30,
        ocean: 25,
        forest: 20,
        sunset: 18,
        candy: 22,
        space: 35,
        rainbow: 28,
        vintage: 12,
        'liquid-ether': 40
      };
      return counts[theme as keyof typeof counts] || 20;
    };

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      particles.forEach(particle => {
        particle.update();
        particle.draw();
      });

      // Add cursor interaction for certain themes
      if (['neon', 'space', 'liquid-ether'].includes(theme)) {
        drawCursorInteraction();
      }

      animationId = requestAnimationFrame(animate);
    };

    const drawCursorInteraction = () => {
      if (!ctx) return;

      // Draw cursor trail effect
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#00D4FF';
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Attract nearby particles
      particles.forEach(particle => {
        const dx = mouse.x - particle.x;
        const dy = mouse.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 100) {
          const force = (100 - distance) / 100;
          particle.vx += (dx / distance) * force * 0.1;
          particle.vy += (dy / distance) * force * 0.1;
        }
      });
    };

    // Handle resize
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    // Handle mouse move
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    // Initialize
    handleResize();
    initParticles();
    animate();

    // Event listeners
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [theme]);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ zIndex: 1 }}
      />
      {children}
    </div>
  );
};

export default AnimatedBackground;
