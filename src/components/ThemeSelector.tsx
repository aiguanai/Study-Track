import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { motion } from 'framer-motion';

const ThemeSelector: React.FC = () => {
  const { theme, setTheme, themes } = useTheme();

  return (
    <div className="fixed top-4 right-4 z-50">
      <div className="bg-[var(--color-surface)]/80 backdrop-blur-lg rounded-2xl p-4 shadow-lg border border-[var(--color-border)]">
        <h3 className="text-sm font-semibold text-[var(--color-text)] mb-3 text-center">
          🎨 Themes
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(themes).map(([key, themeData]) => (
            <motion.button
              key={key}
              onClick={() => setTheme(key as any)}
              className={`p-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                theme === key
                  ? 'bg-[var(--color-primary)] text-white shadow-lg'
                  : 'bg-[var(--color-background)]/50 text-[var(--color-text)] hover:bg-[var(--color-surface)]'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              style={{
                background: theme === key 
                  ? `linear-gradient(135deg, var(--color-primary), var(--color-accent))`
                  : undefined
              }}
            >
              <div className="flex items-center justify-center space-x-1">
                <span className="text-lg">
                  {themeData.doodles[0]}
                </span>
                <span className="truncate">
                  {themeData.name.split(' ')[0]}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ThemeSelector;
