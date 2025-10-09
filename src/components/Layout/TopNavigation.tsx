import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { 
  Home, 
  Timer, 
  BarChart3, 
  BookOpen, 
  Settings, 
  CheckSquare,
  Calendar,
  User,
  Palette,
  LogOut,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useProfile } from '../../hooks/useProfile';

const TopNavigation: React.FC = () => {
  const { user, signOut } = useAuth();
  const { theme, setTheme, themes } = useTheme();
  const { profile } = useProfile();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);

  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard', path: '/dashboard' },
    { id: 'timer', icon: Timer, label: 'Timer', path: '/timer' },
    { id: 'todos', icon: CheckSquare, label: 'Todos', path: '/todos' },
    { id: 'calendar', icon: Calendar, label: 'Calendar', path: '/calendar' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { id: 'journal', icon: BookOpen, label: 'Journal', path: '/journal' },
  ];

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    setShowThemeDropdown(false);
  };

  const handleSignOut = () => {
    signOut();
    setShowUserDropdown(false);
  };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 h-16 backdrop-blur-lg bg-[var(--color-surface)]/80 border-b border-[var(--color-border)] z-40"
    >
      <div className="flex items-center justify-between h-full px-6">
        {/* Logo */}
        <div className="flex items-center space-x-8">
          <h1 className="text-xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] bg-clip-text text-transparent">
            StudyFlow
          </h1>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <NavLink
                key={item.id}
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] border border-[var(--color-primary)]/30'
                      : 'text-[var(--color-textSecondary)] hover:bg-[var(--color-surface)]/50 hover:text-[var(--color-text)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <motion.div
                    className="flex items-center space-x-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <item.icon className="w-4 h-4" />
                    <span className="font-medium text-sm">{item.label}</span>
                  </motion.div>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* User Profile Section */}
        <div className="relative">
          <motion.button
            onClick={() => setShowUserDropdown(!showUserDropdown)}
            className="flex items-center space-x-3 p-2 rounded-xl hover:bg-[var(--color-surface)]/50 transition-all duration-200"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {profile?.avatar_url ? (
              <img 
                src={profile.avatar_url} 
                alt="Profile" 
                className="w-8 h-8 rounded-full object-cover border-2 border-[var(--color-border)]"
                onError={(e) => {
                  // Fallback to default avatar if image fails to load
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
            ) : null}
            <div className={`w-8 h-8 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] rounded-full flex items-center justify-center ${profile?.avatar_url ? 'hidden' : ''}`}>
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-[var(--color-text)]">
                {profile?.full_name || user?.user_metadata?.full_name || 'User'}
              </p>
              <p className="text-xs text-[var(--color-textSecondary)]">
                {user?.email}
              </p>
            </div>
            <ChevronDown className={`w-4 h-4 text-[var(--color-textSecondary)] transition-transform duration-200 ${
              showUserDropdown ? 'rotate-180' : ''
            }`} />
          </motion.button>

          {/* User Dropdown */}
          <AnimatePresence>
            {showUserDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 top-full mt-2 w-48 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-xl backdrop-blur-lg"
              >
                <div className="p-2">
                  <NavLink
                    to="/settings"
                    className="flex items-center space-x-3 w-full px-3 py-2 text-left text-[var(--color-text)] hover:bg-[var(--color-background)]/50 rounded-lg transition-colors"
                    onClick={() => setShowUserDropdown(false)}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </NavLink>
                  
                  <div className="relative">
                    <button
                      onClick={() => setShowThemeDropdown(!showThemeDropdown)}
                      className="flex items-center justify-between w-full px-3 py-2 text-left text-[var(--color-text)] hover:bg-[var(--color-background)]/50 rounded-lg transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <Palette className="w-4 h-4" />
                        <span>Change Theme</span>
                      </div>
                      <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${
                        showThemeDropdown ? 'rotate-180' : ''
                      }`} />
                    </button>
                    
                    <AnimatePresence>
                      {showThemeDropdown && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="ml-4 mt-1 space-y-1"
                        >
                          {Object.keys(themes).map((themeName) => (
                            <button
                              key={themeName}
                              onClick={() => handleThemeChange(themeName)}
                              className={`w-full px-3 py-1 text-left text-sm rounded-md transition-colors capitalize ${
                                theme === themeName
                                  ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)]'
                                  : 'text-[var(--color-textSecondary)] hover:bg-[var(--color-background)]/50'
                              }`}
                            >
                              {themeName}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <hr className="my-2 border-[var(--color-border)]" />
                  
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-3 w-full px-3 py-2 text-left text-[var(--color-error)] hover:bg-[var(--color-error)]/10 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.nav>
  );
};

export default TopNavigation;
