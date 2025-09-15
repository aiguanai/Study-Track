import React from 'react';
import { motion } from 'framer-motion';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Home, 
  Timer, 
  BarChart3, 
  BookOpen, 
  Settings, 
  CheckSquare
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Navigation: React.FC = () => {
  const { signOut } = useAuth();
  const location = useLocation();

  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard', path: '/dashboard' },
    { id: 'timer', icon: Timer, label: 'Timer', path: '/timer' },
    { id: 'todos', icon: CheckSquare, label: 'Todos', path: '/todos' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { id: 'journal', icon: BookOpen, label: 'Journal', path: '/journal' },
    { id: 'settings', icon: Settings, label: 'Settings', path: '/settings' },
  ];


  return (
    <motion.nav
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="fixed left-0 top-0 h-full w-64 backdrop-blur-lg bg-[var(--color-surface)]/80 border-r border-[var(--color-border)] z-40"
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="p-6 border-b border-[var(--color-border)]">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
            StudyFlow
          </h1>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 p-4">
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) => 
                `w-full flex items-center space-x-3 px-4 py-3 rounded-xl mb-2 transition-all duration-200 ${
                  isActive
                    ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/30'
                    : 'text-[var(--color-textSecondary)] hover:bg-[var(--color-surface)]/50 hover:text-[var(--color-text)]'
                }`
              }
            >
              {({ isActive }) => (
                <motion.div
                  className="flex items-center space-x-3 w-full"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </motion.div>
              )}
            </NavLink>
          ))}
        </div>

        {/* Sign Out */}
        <div className="p-4 border-t border-[var(--color-border)]">
          <motion.button
            onClick={signOut}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-[var(--color-textSecondary)] hover:bg-[var(--color-error)]/10 hover:text-[var(--color-error)] transition-all duration-200"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
};

export default Navigation;