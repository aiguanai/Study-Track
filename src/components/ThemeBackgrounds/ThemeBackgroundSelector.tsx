import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import LiquidEtherBackground from '../LiquidEtherBackground';
import NeonBackground from './NeonBackground';
import SpaceBackground from './SpaceBackground';
import LightModeBackground from './LightModeBackground';
import AnimatedBackground from './AnimatedBackground';
import CandyLandBackground from './CandyLandBackground';
import VintageLibraryBackground from './VintageLibraryBackground';
import RainbowBubblesBackground from './RainbowBubblesBackground';
import ForestLeavesBackground from './ForestLeavesBackground';
import WarmSunBackground from './WarmSunBackground';

const ThemeBackgroundSelector: React.FC = () => {
  const { theme } = useTheme();

  switch (theme) {
    case 'liquid-ether':
      return <LiquidEtherBackground />;
    
    case 'neon':
      return <NeonBackground />;
    
    case 'space':
      return <SpaceBackground />;
    
    case 'candy':
      return <CandyLandBackground />;
    
    case 'vintage':
      return <VintageLibraryBackground />;
    
    case 'light':
      return <LightModeBackground />;
    
    case 'rainbow':
      return <RainbowBubblesBackground />;
    
    case 'warm':
      return <WarmSunBackground />;
    
    case 'forest':
      return <ForestLeavesBackground />;
    
    case 'dark':
    case 'ocean':
    case 'sunset':
    default:
      return <AnimatedBackground />;
  }
};

export default ThemeBackgroundSelector;
