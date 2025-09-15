import React, { useEffect, useRef, useState } from 'react';

const CandyLandBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [clickEffects, setClickEffects] = useState<Array<{ x: number; y: number; time: number }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let candies: Candy[] = [];

    class Candy {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      emoji: string;
      rotation: number;
      rotationSpeed: number;
      life: number;
      maxLife: number;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = (Math.random() - 0.5) * 1;
        this.size = Math.random() * 20 + 15;
        this.emoji = this.getRandomCandy();
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;
        this.life = 0;
        this.maxLife = Math.random() * 1000 + 500;
      }

      getRandomCandy(): string {
        const candies = ['🍭', '🍬', '🧁', '🍰', '🎂', '🍪', '🍫', '🍩', '🍯', '🍓'];
        return candies[Math.floor(Math.random() * candies.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        this.life++;

        // Gentle bounce off edges
        if (this.x < 0 || this.x > canvas.width) {
          this.vx *= -0.8;
          this.x = Math.max(0, Math.min(canvas.width, this.x));
        }
        if (this.y < 0 || this.y > canvas.height) {
          this.vy *= -0.8;
          this.y = Math.max(0, Math.min(canvas.height, this.y));
        }

        // Reset if life is over
        if (this.life > this.maxLife) {
          this.x = Math.random() * canvas.width;
          this.y = Math.random() * canvas.height;
          this.life = 0;
        }
      }

      draw() {
        if (!ctx) return;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.emoji, 0, 0);
        ctx.restore();
      }
    }

    const initCandies = () => {
      candies = [];
      for (let i = 0; i < 15; i++) {
        candies.push(new Candy());
      }
    };

    const animate = () => {
      ctx.fillStyle = 'rgba(255, 240, 245, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      candies.forEach(candy => {
        candy.update();
        candy.draw();
      });

      // Draw click effects
      setClickEffects(prev => {
        const newEffects = prev.filter(effect => {
          const age = Date.now() - effect.time;
          if (age > 1000) return false;

          // Draw spiral effect
          ctx.save();
          ctx.translate(effect.x, effect.y);
          
          for (let i = 0; i < 10; i++) {
            const angle = (age / 50) * 0.1 + (i * Math.PI * 2) / 10;
            const radius = (age / 20) * 0.5;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            ctx.fillStyle = i % 2 === 0 ? '#FF69B4' : '#87CEEB';
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
          
          ctx.restore();
          return true;
        });
        return newEffects;
      });

      animationId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initCandies();
    };

    const handleClick = (e: MouseEvent) => {
      setClickEffects(prev => [...prev, { x: e.clientX, y: e.clientY, time: Date.now() }]);
    };

    handleResize();
    initCandies();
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
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    />
  );
};

export default CandyLandBackground;
