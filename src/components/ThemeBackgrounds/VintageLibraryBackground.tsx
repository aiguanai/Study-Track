import React, { useEffect, useRef } from 'react';

const VintageLibraryBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let pages: Page[] = [];

    class Page {
      x: number;
      y: number;
      width: number;
      height: number;
      rotation: number;
      rotationSpeed: number;
      life: number;
      maxLife: number;
      color: string;

      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.width = Math.random() * 40 + 20;
        this.height = Math.random() * 60 + 30;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
        this.life = 0;
        this.maxLife = Math.random() * 2000 + 1000;
        this.color = this.getRandomPageColor();
      }

      getRandomPageColor(): string {
        const colors = ['#F5F5DC', '#FAF0E6', '#D2B48C', '#DEB887', '#F0E68C', '#FDF5E6'];
        return colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.rotation += this.rotationSpeed;
        this.life++;

        // Gentle movement
        this.x += Math.sin(this.life * 0.01) * 0.2;
        this.y += Math.cos(this.life * 0.01) * 0.1;

        // Keep within bounds
        if (this.x < -50) this.x = canvas.width + 50;
        if (this.x > canvas.width + 50) this.x = -50;
        if (this.y < -50) this.y = canvas.height + 50;
        if (this.y > canvas.height + 50) this.y = -50;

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

        // Draw page with shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        // Page background
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // Page border
        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 1;
        ctx.strokeRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // Page lines
        ctx.strokeStyle = '#D2B48C';
        ctx.lineWidth = 0.5;
        for (let i = 1; i < 5; i++) {
          const y = -this.height / 2 + (this.height / 5) * i;
          ctx.beginPath();
          ctx.moveTo(-this.width / 2 + 5, y);
          ctx.lineTo(this.width / 2 - 5, y);
          ctx.stroke();
        }

        // Page corner fold
        ctx.fillStyle = '#D2B48C';
        ctx.beginPath();
        ctx.moveTo(this.width / 2 - 10, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 2);
        ctx.lineTo(this.width / 2, -this.height / 2 + 10);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }

    const initPages = () => {
      pages = [];
      for (let i = 0; i < 8; i++) {
        pages.push(new Page());
      }
    };

    const animate = () => {
      // Create animated gradient background
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      const time = Date.now() * 0.001;
      gradient.addColorStop(0, `hsl(${45 + Math.sin(time) * 10}, 30%, ${85 + Math.sin(time * 0.5) * 5}%)`);
      gradient.addColorStop(0.5, `hsl(${35 + Math.cos(time * 0.7) * 8}, 25%, ${80 + Math.cos(time * 0.3) * 8}%)`);
      gradient.addColorStop(1, `hsl(${40 + Math.sin(time * 0.4) * 6}, 35%, ${88 + Math.sin(time * 0.6) * 4}%)`);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw floating pages
      pages.forEach(page => {
        page.update();
        page.draw();
      });

      animationId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initPages();
    };

    handleResize();
    initPages();
    animate();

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

export default VintageLibraryBackground;
