import React, { useEffect, useRef } from 'react';

const RainbowBubblesBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clickEffectsRef = useRef<Array<{ x: number; y: number; time: number }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let balls: RainbowBall[] = [];

    const pastelColors = [
      '#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', 
      '#BAE1FF', '#E6B3FF', '#FFB3E6', '#B3E6FF',
      '#FFE6B3', '#E6FFB3', '#B3FFE6', '#FFB3FF'
    ];

    class RainbowBall {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rotation: number;
      rotationSpeed: number;
      life: number;
      maxLife: number;

      constructor() {
        this.x = Math.random() * (canvas?.width || 800);
        this.y = Math.random() * (canvas?.height || 600);
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 15 + 10;
        this.color = pastelColors[Math.floor(Math.random() * pastelColors.length)];
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        this.life = 0;
        this.maxLife = Math.random() * 2000 + 1000;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        this.life++;

        // Gentle bounce off edges
        if (this.x < 0 || this.x > (canvas?.width || 800)) {
          this.vx *= -0.8;
          this.x = Math.max(0, Math.min(canvas?.width || 800, this.x));
        }
        if (this.y < 0 || this.y > (canvas?.height || 600)) {
          this.vy *= -0.8;
          this.y = Math.max(0, Math.min(canvas?.height || 600, this.y));
        }

        // Reset if life is over
        if (this.life > this.maxLife) {
          this.x = Math.random() * (canvas?.width || 800);
          this.y = Math.random() * (canvas?.height || 600);
          this.life = 0;
        }
      }

      draw() {
        if (!ctx) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw pastel ball with gradient
        const gradient = ctx.createRadialGradient(
          -this.size * 0.3, -this.size * 0.3, 0,
          0, 0, this.size
        );
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, this.color + 'CC');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Add subtle highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.beginPath();
        ctx.arc(-this.size * 0.3, -this.size * 0.3, this.size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      }
    }

    const initBalls = () => {
      balls = [];
      for (let i = 0; i < 20; i++) {
        balls.push(new RainbowBall());
      }
    };

    const drawRainbowEffects = () => {
      const currentTime = Date.now();
      
      // Filter out expired effects and draw active ones
      clickEffectsRef.current = clickEffectsRef.current.filter(effect => {
        const age = currentTime - effect.time;
        if (age > 3000) return false; // 3 second duration

        // Draw rainbow forming animation
        ctx.save();
        ctx.translate(effect.x, effect.y);
        
        const progress = age / 3000; // 0 to 1
        const rainbowColors = ['#FF6B6B', '#FFD93D', '#6BCF7F', '#4D96FF', '#9B59B6', '#FF8E53', '#FF6B9D'];
        
        // Draw expanding rainbow circles
        for (let i = 0; i < rainbowColors.length; i++) {
          const color = rainbowColors[i];
          const radius = (progress * 60) + (i * 8);
          const alpha = (1 - progress) * 0.8;
          
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = color;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        // Add sparkles around the rainbow
        for (let i = 0; i < 8; i++) {
          const angle = (age / 100) * 0.5 + (i * Math.PI * 2) / 8;
          const sparkleRadius = (progress * 80) + 20;
          const x = Math.cos(angle) * sparkleRadius;
          const y = Math.sin(angle) * sparkleRadius;
          
          ctx.globalAlpha = (1 - progress) * 0.6;
          ctx.fillStyle = rainbowColors[i % rainbowColors.length];
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
        return true;
      });
    };

    const animate = () => {
      // Draw sky blue background
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#87CEEB'); // Sky blue
      gradient.addColorStop(0.5, '#B0E0E6'); // Powder blue
      gradient.addColorStop(1, '#E0F6FF'); // Light blue
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      balls.forEach(ball => {
        ball.update();
        ball.draw();
      });

      // Draw rainbow forming animations
      drawRainbowEffects();

      animationId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initBalls();
    };

    const handleClick = (e: MouseEvent) => {
      clickEffectsRef.current.push({ x: e.clientX, y: e.clientY, time: Date.now() });
    };

    handleResize();
    initBalls();
    animate();

    window.addEventListener('resize', handleResize);
    window.addEventListener('click', handleClick);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-auto cursor-pointer"
      style={{ zIndex: 1 }}
    />
  );
};

export default RainbowBubblesBackground;