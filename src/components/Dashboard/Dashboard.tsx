import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Plus, Clock, Target, TrendingUp, Edit3, Trash2, CheckCircle } from 'lucide-react';
import { useStudySessions } from '../../hooks/useStudySessions';
import { useSubjects } from '../../hooks/useSubjects';
import { useAuth } from '../../contexts/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { startOfDay, subDays, isSameDay } from 'date-fns';
import toast from 'react-hot-toast';

const motivationalQuotes = [
  "The journey of a thousand miles begins with one step.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "The only way to do great work is to love what you do.",
  "Don't watch the clock; do what it does. Keep going.",
  "The future depends on what you do today.",
];

const Dashboard: React.FC = () => {
  const { sessions, activeSession, startSession } = useStudySessions();
  const { subjects, addSubject, updateSubject, deleteSubject } = useSubjects();
  const { user } = useAuth();
  const { profile } = useProfile();
  const [currentQuote, setCurrentQuote] = useState(0);
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectColor, setNewSubjectColor] = useState('#3B82F6');
  const [editingSubject, setEditingSubject] = useState<{id: string, name: string, color: string} | null>(null);

  // Rotate quotes every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % motivationalQuotes.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  // Calculate stats
  const today = startOfDay(new Date());
  const todaySessions = sessions.filter(
    session => startOfDay(new Date(session.start_time)).getTime() === today.getTime()
  );
  const todayTime = todaySessions.reduce((total, session) => total + session.duration, 0);

  const weekSessions = sessions.filter(
    session => new Date(session.start_time) >= subDays(today, 7)
  );
  const weekTime = weekSessions.reduce((total, session) => total + session.duration, 0);

  const streak = calculateStreak(sessions);

  const handleStartSession = async (subjectId: string) => {
    if (activeSession) {
      toast.error('Please stop the current session first');
      return;
    }
    await startSession(subjectId);
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;

    await addSubject(newSubjectName.trim(), newSubjectColor);
    setNewSubjectName('');
    setShowAddSubject(false);
  };

  const handleEditSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject || !editingSubject.name.trim()) return;

    await updateSubject(editingSubject.id, {
      name: editingSubject.name.trim(),
      color: editingSubject.color
    });
    setEditingSubject(null);
  };

  const handleDeleteSubject = async (subjectId: string) => {
    if (window.confirm('Are you sure you want to delete this subject? This action cannot be undone.')) {
      await deleteSubject(subjectId);
    }
  };

  const openEditModal = (subject: any) => {
    setEditingSubject({
      id: subject.id,
      name: subject.name,
      color: subject.color
    });
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  // Calculate today's study time and goal progress
  const todaySessionsForGoal = sessions.filter(session => 
    isSameDay(new Date(session.start_time), new Date())
  );
  const todayStudyTime = todaySessionsForGoal.reduce((total, session) => total + session.duration, 0);
  const dailyGoalMinutes = profile?.daily_goal_minutes || 120;
  const dailyGoalSeconds = dailyGoalMinutes * 60;
  const goalProgress = Math.min((todayStudyTime / dailyGoalSeconds) * 100, 100);
  const isGoalAchieved = todayStudyTime >= dailyGoalSeconds;

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold text-[var(--color-text)] mb-4">
          Welcome {user?.user_metadata?.full_name ? user.user_metadata.full_name.split(' ')[0] : 'back'}, what's your plan today?
        </h1>
        <motion.div
          key={currentQuote}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-gradient-to-r from-[var(--color-primary)]/20 to-[var(--color-accent)]/20 backdrop-blur-sm border border-[var(--color-border)] rounded-2xl p-6"
        >
          <p className="text-lg text-[var(--color-text)] italic">
            "{motivationalQuotes[currentQuote]}"
          </p>
        </motion.div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Clock}
          title="Today's Study Time"
          value={formatDuration(todayTime)}
          color="primary"
        />
        <StatCard
          icon={TrendingUp}
          title="This Week"
          value={formatDuration(weekTime)}
          color="accent"
        />
        <StatCard
          icon={Target}
          title="Study Streak"
          value={`${streak} days`}
          color="success"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`bg-gradient-to-br from-[var(--color-surface)]/60 to-[var(--color-background)]/40 backdrop-blur-lg border border-[var(--color-border)] rounded-2xl p-6 ${
            isGoalAchieved ? 'ring-2 ring-[var(--color-success)]' : ''
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className={`p-3 rounded-xl ${
                isGoalAchieved 
                  ? 'bg-[var(--color-success)]/20 text-[var(--color-success)]' 
                  : 'bg-[var(--color-primary)]/20 text-[var(--color-primary)]'
              }`}>
                {isGoalAchieved ? <CheckCircle className="w-6 h-6" /> : <Target className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-text)]">Daily Goal</h3>
                <p className="text-sm text-[var(--color-textSecondary)]">
                  {formatDuration(todayStudyTime)} / {dailyGoalMinutes}m
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--color-textSecondary)]">Progress</span>
              <span className={`font-medium ${isGoalAchieved ? 'text-[var(--color-success)]' : 'text-[var(--color-primary)]'}`}>
                {Math.round(goalProgress)}%
              </span>
            </div>
            <div className="w-full bg-[var(--color-border)] rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  isGoalAchieved ? 'bg-[var(--color-success)]' : 'bg-[var(--color-primary)]'
                }`}
                style={{ width: `${goalProgress}%` }}
              />
            </div>
            {isGoalAchieved && (
              <p className="text-sm text-[var(--color-success)] font-medium text-center">
                🎉 Goal achieved!
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Active Session */}
      {activeSession && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`bg-gradient-to-r backdrop-blur-sm border-2 rounded-2xl p-6 ${
            activeSession.is_paused
              ? 'from-[var(--color-warning)]/10 to-[var(--color-warning)]/5 border-[var(--color-warning)]/30'
              : 'from-[var(--color-primary)]/10 to-[var(--color-accent)]/10 border-[var(--color-primary)]/30'
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-semibold text-[var(--color-text)] mb-2">
                {activeSession.is_paused ? '⏸️ Paused Study Session' : '📚 Active Study Session'}
              </h3>
              <p className="text-[var(--color-textSecondary)]">
                {activeSession.is_paused 
                  ? 'Your session is paused. Click resume when ready to continue!'
                  : 'You\'re currently studying! Keep up the great work!'
                }
              </p>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${
                activeSession.is_paused 
                  ? 'text-[var(--color-warning)]' 
                  : 'text-[var(--color-primary)]'
              }`}>
                <LiveTimer startTime={activeSession.start_time} isPaused={activeSession.is_paused} accumulatedDuration={activeSession.accumulated_duration} />
              </div>
              <p className="text-sm text-[var(--color-textSecondary)]">
                {activeSession.is_paused ? 'Total time' : 'Time elapsed'}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick Start */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-[var(--color-text)]">Quick Start</h2>
          <motion.button
            onClick={() => setShowAddSubject(true)}
            className="flex items-center space-x-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded-xl hover:bg-[var(--color-primary)]/80 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Subject</span>
          </motion.button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <motion.div
              key={subject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-xl p-6 hover:shadow-lg transition-all duration-200"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  <h3 className="font-semibold text-[var(--color-text)]">
                    {subject.name}
                  </h3>
                </div>
                <div className="flex items-center space-x-2">
                  <motion.button
                    onClick={() => openEditModal(subject)}
                    className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10 rounded-lg transition-all duration-200"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Edit3 className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    onClick={() => handleDeleteSubject(subject.id)}
                    className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-error)] hover:bg-[var(--color-error)]/10 rounded-lg transition-all duration-200"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
              <motion.button
                onClick={() => handleStartSession(subject.id)}
                disabled={!!activeSession}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white py-2 rounded-lg hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: activeSession ? 1 : 1.02 }}
                whileTap={{ scale: activeSession ? 1 : 0.98 }}
              >
                <Play className="w-4 h-4" />
                <span>Start Study</span>
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Add Subject Modal */}
      {showAddSubject && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowAddSubject(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-semibold text-[var(--color-text)] mb-4">
              Add New Subject
            </h3>
            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                  Subject Name
                </label>
                <input
                  type="text"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  className="w-full px-4 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] placeholder-[var(--color-textSecondary)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
                  placeholder="e.g., Mathematics"
                  required
                />
              </div>
              <div>
                <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                  Color
                </label>
                <input
                  type="color"
                  value={newSubjectColor}
                  onChange={(e) => setNewSubjectColor(e.target.value)}
                  className="w-full h-10 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl cursor-pointer"
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddSubject(false)}
                  className="flex-1 py-2 px-4 border border-[var(--color-border)] text-[var(--color-textSecondary)] rounded-xl hover:bg-[var(--color-surface)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white rounded-xl hover:shadow-md transition-all duration-200"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}

      {/* Edit Subject Modal */}
      {editingSubject && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setEditingSubject(null)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-xl font-semibold text-[var(--color-text)] mb-4">
              Edit Subject
            </h3>
            <form onSubmit={handleEditSubject} className="space-y-4">
              <div>
                <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                  Subject Name
                </label>
                <input
                  type="text"
                  value={editingSubject.name}
                  onChange={(e) => setEditingSubject({...editingSubject, name: e.target.value})}
                  className="w-full px-4 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] placeholder-[var(--color-textSecondary)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
                  placeholder="e.g., Mathematics"
                  required
                />
              </div>
              <div>
                <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                  Color
                </label>
                <input
                  type="color"
                  value={editingSubject.color}
                  onChange={(e) => setEditingSubject({...editingSubject, color: e.target.value})}
                  className="w-full h-10 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl cursor-pointer"
                />
              </div>
              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="flex-1 py-2 px-4 border border-[var(--color-border)] text-[var(--color-textSecondary)] rounded-xl hover:bg-[var(--color-surface)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white rounded-xl hover:shadow-md transition-all duration-200"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

// Helper components
const StatCard: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  value: string;
  color: string;
}> = ({ icon: Icon, title, value, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-xl p-6 hover:shadow-lg transition-all duration-200"
    whileHover={{ scale: 1.02 }}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-[var(--color-textSecondary)] text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-[var(--color-text)] mt-1">{value}</p>
      </div>
      <div className={`p-3 rounded-xl bg-[var(--color-${color})]/20`}>
        <Icon className={`w-6 h-6 text-[var(--color-${color})]`} />
      </div>
    </div>
  </motion.div>
);

const LiveTimer: React.FC<{ 
  startTime: string; 
  isPaused?: boolean; 
  accumulatedDuration?: number; 
}> = ({ startTime, isPaused = false, accumulatedDuration = 0 }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (isPaused) {
      // If paused, show accumulated time
      setElapsed(accumulatedDuration);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const start = new Date(startTime).getTime();
      const currentDuration = Math.floor((now - start) / 1000);
      const totalElapsed = accumulatedDuration + currentDuration;
      setElapsed(totalElapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, isPaused, accumulatedDuration]);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  return (
    <span>
      {hours > 0 && `${hours.toString().padStart(2, '0')}:`}
      {minutes.toString().padStart(2, '0')}:
      {seconds.toString().padStart(2, '0')}
    </span>
  );
};

// Helper function to calculate study streak
function calculateStreak(sessions: any[]): number {
  if (sessions.length === 0) return 0;

  const today = startOfDay(new Date());
  let streak = 0;
  let currentDate = today;

  while (true) {
    const dayStart = startOfDay(currentDate);
    const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
    
    const hasSessions = sessions.some(session => {
      const sessionDate = new Date(session.start_time);
      return sessionDate >= dayStart && sessionDate < dayEnd;
    });

    if (hasSessions) {
      streak++;
      currentDate = subDays(currentDate, 1);
    } else if (currentDate.getTime() === today.getTime()) {
      // No sessions today, but check if there were sessions yesterday
      currentDate = subDays(currentDate, 1);
    } else {
      break;
    }
  }

  return streak;
}

export default Dashboard;