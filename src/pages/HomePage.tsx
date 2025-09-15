import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, LogIn, UserPlus } from 'lucide-react';

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gradient-to-br from-white via-blue-50 to-indigo-100">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 text-4xl doodle-float opacity-20">☀️</div>
        <div className="absolute top-20 right-20 text-3xl doodle-bounce opacity-20">🌻</div>
        <div className="absolute bottom-20 left-20 text-3xl doodle-float opacity-20">🦋</div>
        <div className="absolute bottom-10 right-10 text-4xl doodle-spin opacity-20">🌸</div>
        <div className="absolute top-1/2 left-1/4 text-2xl doodle-bounce opacity-20">🌈</div>
        <div className="absolute top-1/3 right-1/4 text-3xl doodle-float opacity-20">✨</div>
        <div className="absolute top-1/4 left-1/3 text-2xl doodle-float opacity-20">📚</div>
        <div className="absolute bottom-1/3 right-1/3 text-3xl doodle-bounce opacity-20">🎯</div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl relative z-10 text-center"
      >
        {/* Logo and App Name */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", delay: 0.2 }}
          className="mb-8"
        >
          <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl">
            <GraduationCap className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            StudyFlow
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Transform your study sessions into a journey of productivity and achievement
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col sm:flex-row gap-6 justify-center items-center"
        >
          <motion.button
            onClick={() => navigate('/login')}
            className="group flex items-center space-x-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-8 py-4 rounded-2xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <LogIn className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-lg font-semibold">Login</span>
          </motion.button>

          <motion.button
            onClick={() => navigate('/signup')}
            className="group flex items-center space-x-3 bg-white text-blue-600 px-8 py-4 rounded-2xl border-2 border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <UserPlus className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-lg font-semibold">Sign Up</span>
          </motion.button>
        </motion.div>

        {/* Features Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
        >
          <div className="bg-white/60 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">⏱️</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Smart Timer</h3>
            <p className="text-gray-600 text-sm">Track your study sessions with intelligent timing and motivational quotes</p>
          </div>

          <div className="bg-white/60 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📊</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Analytics</h3>
            <p className="text-gray-600 text-sm">Visualize your progress with detailed insights and performance metrics</p>
          </div>

          <div className="bg-white/60 backdrop-blur-lg rounded-xl p-6 border border-gray-200 shadow-lg">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">🎨</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Beautiful Themes</h3>
            <p className="text-gray-600 text-sm">Choose from multiple stunning themes to personalize your experience</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default HomePage;
