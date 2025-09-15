import React, { useEffect, useRef } from 'react';

interface Leaf {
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
  spiralCenterX: number;
  spiralCenterY: number;
  spiralRadius: number;
  spiralAngle: number;
  spiralSpeed: number;
  spiralRadiusSpeed: number;
  color: string;
}

const ForestLeavesBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const forestColors = [
    '#22C55E', '#16A34A', '#15803D', '#166534', '#14532D',
    '#84CC16', '#65A30D', '#4D7C0F', '#365314', '#1A2E05',
    '#10B981', '#059669', '#047857', '#065F46', '#064E3B'
  ];

  const drawLeaf = (ctx: CanvasRenderingContext2D, leaf: Leaf) => {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.rotation);
    ctx.globalAlpha = leaf.opacity;
    ctx.fillStyle = leaf.color;
    ctx.strokeStyle = leaf.color;
    ctx.lineWidth = 1;

    // Draw leaf shape
    ctx.beginPath();
    ctx.moveTo(0, -leaf.size * 0.3);
    ctx.quadraticCurveTo(leaf.size * 0.2, -leaf.size * 0.1, leaf.size * 0.4, leaf.size * 0.2);
    ctx.quadraticCurveTo(leaf.size * 0.3, leaf.size * 0.4, 0, leaf.size * 0.5);
    ctx.quadraticCurveTo(-leaf.size * 0.3, leaf.size * 0.4, -leaf.size * 0.4, leaf.size * 0.2);
    ctx.quadraticCurveTo(-leaf.size * 0.2, -leaf.size * 0.1, 0, -leaf.size * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Add leaf veins
    ctx.strokeStyle = leaf.color + '80';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -leaf.size * 0.3);
    ctx.lineTo(0, leaf.size * 0.5);
    ctx.moveTo(-leaf.size * 0.1, -leaf.size * 0.1);
    ctx.lineTo(-leaf.size * 0.2, leaf.size * 0.3);
    ctx.moveTo(leaf.size * 0.1, -leaf.size * 0.1);
    ctx.lineTo(leaf.size * 0.2, leaf.size * 0.3);
    ctx.stroke();

    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let leaves: Leaf[] = [];
    let time = 0;

    const createLeaf = (): Leaf => {
      const spiralCenterX = Math.random() * canvas.width;
      const spiralCenterY = Math.random() * canvas.height;
      const initialRadius = Math.random() * 50 + 20;
      
      return {
        x: spiralCenterX + Math.cos(0) * initialRadius,
        y: spiralCenterY + Math.sin(0) * initialRadius,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 8 + 4,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        opacity: Math.random() * 0.6 + 0.3,
        life: 0,
        maxLife: Math.random() * 2000 + 1000,
        spiralCenterX,
        spiralCenterY,
        spiralRadius: initialRadius,
        spiralAngle: 0,
        spiralSpeed: (Math.random() - 0.5) * 0.02 + 0.01,
        spiralRadiusSpeed: (Math.random() - 0.5) * 0.1,
        color: forestColors[Math.floor(Math.random() * forestColors.length)]
      };
    };

    const initLeaves = () => {
      leaves = [];
      for (let i = 0; i < 30; i++) {
        leaves.push(createLeaf());
      }
    };

    const updateLeaves = () => {
      time += 0.016;
      
      leaves.forEach(leaf => {
        leaf.life++;
        
        // Update spiral motion
        leaf.spiralAngle += leaf.spiralSpeed;
        leaf.spiralRadius += leaf.spiralRadiusSpeed;
        
        // Add some variation to the spiral
        const radiusVariation = Math.sin(time * 0.5 + leaf.spiralAngle * 2) * 10;
        const currentRadius = leaf.spiralRadius + radiusVariation;
        
        // Calculate new position based on spiral
        const newX = leaf.spiralCenterX + Math.cos(leaf.spiralAngle) * currentRadius;
        const newY = leaf.spiralCenterY + Math.sin(leaf.spiralAngle) * currentRadius;
        
        // Add gentle drift
        leaf.x = newX + Math.sin(time * 0.3 + leaf.life * 0.01) * 2;
        leaf.y = newY + Math.cos(time * 0.2 + leaf.life * 0.008) * 1.5;
        
        // Update rotation
        leaf.rotation += leaf.rotationSpeed;
        
        // Gentle floating motion
        leaf.vy += Math.sin(leaf.life * 0.01) * 0.01;
        leaf.vx += Math.cos(leaf.life * 0.008) * 0.005;
        
        // Apply velocity
        leaf.x += leaf.vx;
        leaf.y += leaf.vy;
        
        // Wrap around edges
        if (leaf.x < -leaf.size) leaf.x = canvas.width + leaf.size;
        if (leaf.x > canvas.width + leaf.size) leaf.x = -leaf.size;
        if (leaf.y < -leaf.size) leaf.y = canvas.height + leaf.size;
        if (leaf.y > canvas.height + leaf.size) leaf.y = -leaf.size;
        
        // Update opacity with gentle pulsing
        leaf.opacity = Math.max(0.1, 0.6 + Math.sin(leaf.life * 0.005) * 0.2);
        
        // Reset if life is over
        if (leaf.life > leaf.maxLife) {
          const newLeaf = createLeaf();
          Object.assign(leaf, newLeaf);
        }
      });
    };

    const drawLeaves = () => {
      leaves.forEach(leaf => {
        drawLeaf(ctx, leaf);
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Add subtle background gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, 'rgba(15, 20, 25, 0.1)');
      gradient.addColorStop(1, 'rgba(31, 41, 55, 0.2)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      updateLeaves();
      drawLeaves();
      
      animationId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initLeaves();
    };

    // Initialize
    handleResize();
    initLeaves();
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

export default ForestLeavesBackground;
