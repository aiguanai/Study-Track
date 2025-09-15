import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

export type Theme = 'dark' | 'light' | 'neon' | 'ocean' | 'forest' | 'sunset' | 'candy' | 'space' | 'rainbow' | 'vintage' | 'liquid-ether' | 'warm';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  themes: Record<Theme, { 
    name: string; 
    colors: Record<string, string>;
    doodles: string[];
    gradient: string;
  }>;
}

const themes = {
  dark: {
    name: 'Dark Mode',
    colors: {
      primary: '#3B82F6',
      secondary: '#1F2937',
      accent: '#F59E0B',
      background: '#0F172A',
      surface: '#1E293B',
      text: '#F8FAFC',
      textSecondary: '#94A3B8',
      border: '#334155',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      inputBg: '#1E293B',
      inputText: '#F8FAFC',
      inputPlaceholder: '#94A3B8',
    },
    doodles: ['🌙', '⭐', '✨', '🌌', '🦉'],
    gradient: 'linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #334155 100%)'
  },
  light: {
    name: 'Light Mode',
    colors: {
      primary: '#3B82F6',
      secondary: '#F1F5F9',
      accent: '#F59E0B',
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      textSecondary: '#64748B',
      border: '#E2E8F0',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      inputBg: '#FFFFFF',
      inputText: '#0F172A',
      inputPlaceholder: '#64748B',
    },
    doodles: ['☀️', '🌻', '🦋', '🌸', '🌈'],
    gradient: 'linear-gradient(135deg, #FFFFFF 0%, #F8FAFC 50%, #E2E8F0 100%)'
  },
  neon: {
    name: 'Neon Cyber',
    colors: {
      primary: '#00F5FF',
      secondary: '#1A0033',
      accent: '#FF00FF',
      background: '#000011',
      surface: '#1A0033',
      text: '#FFFFFF',
      textSecondary: '#CCCCFF',
      border: '#3300FF',
      success: '#00FF88',
      warning: '#FFAA00',
      error: '#FF0066',
      inputBg: '#1A0033',
      inputText: '#FFFFFF',
      inputPlaceholder: '#CCCCFF',
    },
    doodles: ['⚡', '🤖', '👾', '🚀', '💫'],
    gradient: 'linear-gradient(135deg, #000011 0%, #1A0033 50%, #3300FF 100%)'
  },
  ocean: {
    name: 'Ocean Depths',
    colors: {
      primary: '#06B6D4',
      secondary: '#0F3460',
      accent: '#16BDCA',
      background: '#0B1426',
      surface: '#0F3460',
      text: '#E0F7FA',
      textSecondary: '#80DEEA',
      border: '#164E63',
      success: '#00BCD4',
      warning: '#FF9800',
      error: '#F44336',
      inputBg: '#0F3460',
      inputText: '#E0F7FA',
      inputPlaceholder: '#80DEEA',
    },
    doodles: ['🌊', '🐠', '🐙', '🦈', '🐚'],
    gradient: 'linear-gradient(135deg, #0B1426 0%, #0F3460 50%, #164E63 100%)'
  },
  forest: {
    name: 'Forest Glow',
    colors: {
      primary: '#22C55E',
      secondary: '#1F2937',
      accent: '#84CC16',
      background: '#0F1419',
      surface: '#1F2937',
      text: '#D1FAE5',
      textSecondary: '#86EFAC',
      border: '#374151',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      inputBg: '#1F2937',
      inputText: '#D1FAE5',
      inputPlaceholder: '#86EFAC',
    },
    doodles: ['🌲', '🦋', '🍄', '🐸', '🦎'],
    gradient: 'linear-gradient(135deg, #0F1419 0%, #1F2937 50%, #374151 100%)'
  },
  sunset: {
    name: 'Sunset Blaze',
    colors: {
      primary: '#F97316',
      secondary: '#451A03',
      accent: '#FBBF24',
      background: '#1C0A00',
      surface: '#451A03',
      text: '#FFF7ED',
      textSecondary: '#FED7AA',
      border: '#7C2D12',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      inputBg: '#451A03',
      inputText: '#FFF7ED',
      inputPlaceholder: '#FED7AA',
    },
    doodles: ['🌅', '🌻', '🦋', '🌺', '🦜'],
    gradient: 'linear-gradient(135deg, #1C0A00 0%, #451A03 50%, #7C2D12 100%)'
  },
  candy: {
    name: 'Candy Land',
    colors: {
      primary: '#FF6B9D',
      secondary: '#FFE4E6',
      accent: '#FFB6C1',
      background: '#FFF0F5',
      surface: '#FFE4E6',
      text: '#8B1538',
      textSecondary: '#C2185B',
      border: '#FFB6C1',
      success: '#FF69B4',
      warning: '#FFD700',
      error: '#FF1493',
      inputBg: '#FFFFFF',
      inputText: '#8B1538',
      inputPlaceholder: '#C2185B',
    },
    doodles: ['🍭', '🍬', '🧁', '🍰', '🎂'],
    gradient: 'linear-gradient(135deg, #FFF0F5 0%, #FFE4E6 50%, #FFB6C1 100%)'
  },
  space: {
    name: 'Space Explorer',
    colors: {
      primary: '#8B5CF6',
      secondary: '#1E1B4B',
      accent: '#A78BFA',
      background: '#0F0B2E',
      surface: '#1E1B4B',
      text: '#E0E7FF',
      textSecondary: '#C4B5FD',
      border: '#4C1D95',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      inputBg: '#1E1B4B',
      inputText: '#E0E7FF',
      inputPlaceholder: '#C4B5FD',
    },
    doodles: ['🚀', '👨‍🚀', '🛸', '🌌', '⭐'],
    gradient: 'linear-gradient(135deg, #0F0B2E 0%, #1E1B4B 50%, #4C1D95 100%)'
  },
  rainbow: {
    name: 'Rainbow Magic',
    colors: {
      primary: '#A78BFA',
      secondary: '#FDF2F8',
      accent: '#FBBF24',
      background: '#FFFBEB',
      surface: '#F0F9FF',
      text: '#581C87',
      textSecondary: '#7C3AED',
      border: '#E879F9',
      success: '#34D399',
      warning: '#FBBF24',
      error: '#F87171',
      inputBg: '#FFFFFF',
      inputText: '#581C87',
      inputPlaceholder: '#A78BFA',
    },
    doodles: ['🌈', '🦄', '✨', '🎨', '🎭'],
    gradient: 'linear-gradient(135deg, #FFE4E6 0%, #FDF2F8 16.66%, #F0F9FF 33.33%, #F0FDF4 50%, #FEF3C7 66.66%, #FDF4FF 83.33%, #FFE4E6 100%)'
  },
  vintage: {
    name: 'Vintage Library',
    colors: {
      primary: '#8B4513',
      secondary: '#F5F5DC',
      accent: '#D2691E',
      background: '#F5F5DC',
      surface: '#FAF0E6',
      text: '#654321',
      textSecondary: '#8B4513',
      border: '#D2691E',
      success: '#228B22',
      warning: '#FF8C00',
      error: '#DC143C',
      inputBg: '#FFFFFF',
      inputText: '#654321',
      inputPlaceholder: '#8B4513',
    },
    doodles: ['📚', '🕰️', '☕', '📖', '✒️'],
    gradient: 'linear-gradient(135deg, #F5F5DC 0%, #FAF0E6 25%, #D2B48C 50%, #DEB887 75%, #F5F5DC 100%)'
  },
  'liquid-ether': {
    name: 'Liquid Ether',
    colors: {
      primary: '#00D4FF',
      secondary: '#0A0A0A',
      accent: '#FF00FF',
      background: '#000000',
      surface: 'rgba(0, 212, 255, 0.1)',
      text: '#FFFFFF',
      textSecondary: '#B0E0FF',
      border: '#00D4FF',
      success: '#00FF88',
      warning: '#FFD700',
      error: '#FF4444',
      inputBg: 'rgba(0, 212, 255, 0.1)',
      inputText: '#FFFFFF',
      inputPlaceholder: '#B0E0FF',
    },
    doodles: ['🌊', '💫', '✨', '🌀', '💎'],
    gradient: 'linear-gradient(135deg, #000000 0%, #0A0A0A 50%, #001122 100%)'
  },
  'warm': {
    name: 'Warm Light',
    colors: {
      primary: '#F97316',
      secondary: '#FFF7ED',
      accent: '#F59E0B',
      background: '#FFFBEB',
      surface: '#FEF3C7',
      text: '#92400E',
      textSecondary: '#B45309',
      border: '#F59E0B',
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626',
      inputBg: '#FFFFFF',
      inputText: '#92400E',
      inputPlaceholder: '#B45309',
    },
    doodles: ['🔥', '☀️', '🌅', '🌻', '🍂'],
    gradient: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 50%, #F59E0B 100%)'
  }
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('dark');
  const { user } = useAuth();

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    
    if (user) {
      await supabase
        .from('profiles')
        .update({ theme: newTheme })
        .eq('id', user.id);
    }
  };

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        const { data } = await supabase
          .from('profiles')
          .select('theme')
          .eq('id', user.id)
          .single();
        
        if (data?.theme) {
          setThemeState(data.theme as Theme);
        }
      };
      fetchProfile();
    }
  }, [user]);

  useEffect(() => {
    const root = document.documentElement;
    const currentTheme = themes[theme];
    
    Object.entries(currentTheme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
    
    // Apply gradient background
    root.style.setProperty('--theme-gradient', currentTheme.gradient);
    
    // Set data attribute for special theme handling
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}