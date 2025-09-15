import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import './LiquidEther.css';

export interface LiquidEtherProps {
  colors?: string[];
  style?: React.CSSProperties;
  className?: string;
}

const defaultColors = ['#5227FF', '#FF9FFC', '#B19EEF'];

export default function LiquidEther({
  colors,
  style = {},
  className = ''
}: LiquidEtherProps): React.ReactElement {
  const { theme, themes } = useTheme();
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Use theme colors or provided colors
    const liquidColors = colors || [
      themes[theme].colors.primary,
      themes[theme].colors.accent,
      themes[theme].colors.secondary
    ];

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      if (!mountRef.current) return;
      const rect = mountRef.current.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    resizeCanvas();
    mountRef.current.appendChild(canvas);

    let animationId: number;
    let time = 0;

    const animate = () => {
      if (!ctx) return;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      time += 0.01;
      
      for (let i = 0; i < 5; i++) {
        const x = (canvas.width / 6) * (i + 1) + Math.sin(time + i) * 100;
        const y = (canvas.height / 2) + Math.cos(time + i * 0.5) * 50;
        const size = 80 + Math.sin(time + i) * 30;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
        gradient.addColorStop(0, liquidColors[i % liquidColors.length] + '80');
        gradient.addColorStop(0.5, liquidColors[i % liquidColors.length] + '40');
        gradient.addColorStop(1, liquidColors[i % liquidColors.length] + '00');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      
      animationId = requestAnimationFrame(animate);
    };

    animate();

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
    });
    resizeObserver.observe(mountRef.current);

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, [colors, theme, themes]);

  return <div ref={mountRef} className={`liquid-ether-container ${className || ''}`} style={style} />;
}
