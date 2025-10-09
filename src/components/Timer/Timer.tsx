import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Square, Clock, Edit3, Plus, Trash2, Coffee, Timer as TimerIcon } from 'lucide-react';
import { useStudySessions } from '../../hooks/useStudySessions';
import { useSubjects } from '../../hooks/useSubjects';
import { useProfile } from '../../hooks/useProfile';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import MotivationalQuotes from '../MotivationalQuotes/MotivationalQuotes';

const Timer: React.FC = () => {
  const {
    sessions,
    activeSession,
    startSession,
    stopSession,
    pauseSession,
    resumeSession,
    addManualSession,
    deleteSession,
  } = useStudySessions();
  const { subjects } = useSubjects();
  const { profile } = useProfile();

  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [currentQuote, setCurrentQuote] = useState<string>('');
  
  // Pomodoro state
  const [pomodoroMode, setPomodoroMode] = useState(false);
  const [pomodoroSession, setPomodoroSession] = useState(1);
  const [isBreak, setIsBreak] = useState(false);
  const [breakType, setBreakType] = useState<'short' | 'long'>('short');

  // Manual entry form
  const [manualData, setManualData] = useState({
    subject_id: '',
    start_time: '',
    end_time: '',
    notes: '',
  });

  useEffect(() => {
    if (subjects.length > 0 && !selectedSubject) {
      setSelectedSubject(subjects[0].id);
      setManualData(prev => ({ ...prev, subject_id: subjects[0].id }));
    }
  }, [subjects, selectedSubject]);

  const handleStart = () => {
    if (!selectedSubject) {
      toast.error('Please select a subject first');
      return;
    }
    startSession(selectedSubject);
  };

  const handleStop = () => {
    if (activeSession) {
      stopSession(sessionNotes);
      setSessionNotes('');
      setShowNotes(false);
    }
  };

  const handlePause = () => {
    if (activeSession) {
      pauseSession();
    }
  };

  const handleResume = () => {
    if (activeSession) {
      resumeSession();
    }
  };

  const handleManualEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const startTime = new Date(manualData.start_time);
    const endTime = new Date(manualData.end_time);
    
    if (endTime <= startTime) {
      toast.error('End time must be after start time');
      return;
    }

    await addManualSession(manualData);
    setManualData({
      subject_id: subjects[0]?.id || '',
      start_time: '',
      end_time: '',
      notes: '',
    });
    setShowManualEntry(false);
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-[var(--color-text)] mb-4">Study Timer</h1>
        <p className="text-[var(--color-textSecondary)]">
          Track your study sessions and stay focused
        </p>
      </div>

      {/* Main Timer Section */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timer Display */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-[var(--color-surface)]/60 to-[var(--color-background)]/40 backdrop-blur-lg border border-[var(--color-border)] rounded-3xl p-8 shadow-2xl"
          >
          {/* Subject Selection */}
          {!activeSession && (
            <div className="mb-8">
              <label className="block text-[var(--color-text)] text-sm font-medium mb-3">
                Select Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--color-background)]/50 border border-[var(--color-border)] rounded-xl text-[var(--color-text)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Pomodoro Mode Toggle */}
          {!activeSession && (
            <div className="mb-6">
              <div className="flex items-center justify-between p-4 bg-[var(--color-surface)]/30 rounded-xl border border-[var(--color-border)]">
                <div className="flex items-center space-x-3">
                  <TimerIcon className="w-5 h-5 text-[var(--color-primary)]" />
                  <div>
                    <h3 className="text-[var(--color-text)] font-medium">Pomodoro Mode</h3>
                    <p className="text-sm text-[var(--color-textSecondary)]">
                      {pomodoroMode 
                        ? `Session ${pomodoroSession}/${profile?.pomodoro_sessions || 4} - ${isBreak ? `${breakType === 'long' ? 'Long' : 'Short'} Break` : 'Study Time'}`
                        : 'Use your study preferences for structured sessions'
                      }
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setPomodoroMode(!pomodoroMode);
                    if (!pomodoroMode) {
                      setPomodoroSession(1);
                      setIsBreak(false);
                      setBreakType('short');
                    }
                  }}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    pomodoroMode
                      ? 'bg-[var(--color-primary)]'
                      : 'bg-[var(--color-border)]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      pomodoroMode ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* Timer Display */}
          <div className="text-center mb-8">
            {activeSession ? (
              <ActiveTimer session={activeSession} />
            ) : (
              <div className="text-6xl font-mono font-bold text-[var(--color-text)] mb-4">
                00:00:00
              </div>
            )}
            
            {activeSession && (
              <div className="text-[var(--color-textSecondary)] text-lg">
                Studying: {subjects.find(s => s.id === activeSession.subject_id)?.name}
              </div>
            )}
          </div>

          {/* Break Reminder */}
          {activeSession && pomodoroMode && !isBreak && (
            <div className="mb-4 p-3 bg-[var(--color-warning)]/20 border border-[var(--color-warning)]/30 rounded-lg">
              <div className="flex items-center space-x-2 text-[var(--color-warning)]">
                <Coffee className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Break reminder: Take a {breakType === 'long' ? 'long' : 'short'} break after this session
                </span>
              </div>
            </div>
          )}

          {/* Timer Controls */}
          <div className="flex justify-center space-x-4 mb-6">
            {!activeSession ? (
              <motion.button
                onClick={handleStart}
                disabled={!selectedSubject}
                className="flex items-center space-x-3 bg-gradient-to-r from-[var(--color-success)] to-[var(--color-primary)] text-white px-8 py-4 rounded-2xl hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play className="w-6 h-6" />
                <span className="text-lg font-semibold">
                  {pomodoroMode ? 'Start Pomodoro' : 'Start Session'}
                </span>
              </motion.button>
            ) : activeSession?.is_paused ? (
              <>
                <motion.button
                  onClick={handleResume}
                  className="flex items-center space-x-2 bg-[var(--color-success)] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Play className="w-5 h-5" />
                  <span>Resume</span>
                </motion.button>
                
                <motion.button
                  onClick={() => setShowNotes(true)}
                  className="flex items-center space-x-2 bg-[var(--color-error)] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Square className="w-5 h-5" />
                  <span>Stop</span>
                </motion.button>
              </>
            ) : (
              <>
                <motion.button
                  onClick={handlePause}
                  className="flex items-center space-x-2 bg-[var(--color-warning)] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Pause className="w-5 h-5" />
                  <span>Pause</span>
                </motion.button>
                
                <motion.button
                  onClick={() => setShowNotes(true)}
                  className="flex items-center space-x-2 bg-[var(--color-error)] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Square className="w-5 h-5" />
                  <span>Stop</span>
                </motion.button>
              </>
            )}
          </div>

          {/* Manual Entry Button */}
          <div className="text-center">
            <motion.button
              onClick={() => setShowManualEntry(true)}
              className="flex items-center space-x-2 mx-auto text-[var(--color-primary)] hover:text-[var(--color-accent)] transition-colors duration-200"
              whileHover={{ scale: 1.02 }}
            >
              <Edit3 className="w-4 h-4" />
              <span>Add Manual Entry</span>
            </motion.button>
          </div>
        </motion.div>
        </div>

        {/* Motivational Quotes Sidebar */}
        <div className="lg:col-span-1">
          <MotivationalQuotes 
            onQuoteSelect={setCurrentQuote}
            selectedQuote={currentQuote}
          />
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-[var(--color-text)] mb-6">Recent Sessions</h2>
        <div className="space-y-4">
          {sessions.slice(0, 10).map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              subjects={subjects}
              onDelete={deleteSession}
            />
          ))}
        </div>
      </div>

      {/* Notes Modal */}
      <AnimatePresence>
        {showNotes && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="text-xl font-semibold text-[var(--color-text)] mb-4">
                Session Notes
              </h3>
              <textarea
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                className="w-full h-32 px-4 py-3 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] placeholder-[var(--color-textSecondary)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200 resize-none"
                placeholder="Add notes about your study session..."
              />
              <div className="flex space-x-3 mt-4">
                <button
                  onClick={() => {
                    setShowNotes(false);
                    setSessionNotes('');
                  }}
                  className="flex-1 py-2 px-4 border border-[var(--color-border)] text-[var(--color-textSecondary)] rounded-xl hover:bg-[var(--color-surface)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStop}
                  className="flex-1 py-2 px-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white rounded-xl hover:shadow-md transition-all duration-200"
                >
                  Stop Session
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manual Entry Modal */}
      <AnimatePresence>
        {showManualEntry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="text-xl font-semibold text-[var(--color-text)] mb-4">
                Add Manual Entry
              </h3>
              <form onSubmit={handleManualEntry} className="space-y-4">
                <div>
                  <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                    Subject
                  </label>
                  <select
                    value={manualData.subject_id}
                    onChange={(e) => setManualData(prev => ({ ...prev, subject_id: e.target.value }))}
                    className="w-full px-4 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
                    required
                  >
                    {subjects.map((subject) => (
                      <option key={subject.id} value={subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                    Start Time
                  </label>
                  <input
                    type="datetime-local"
                    value={manualData.start_time}
                    onChange={(e) => setManualData(prev => ({ ...prev, start_time: e.target.value }))}
                    className="w-full px-4 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                    End Time
                  </label>
                  <input
                    type="datetime-local"
                    value={manualData.end_time}
                    onChange={(e) => setManualData(prev => ({ ...prev, end_time: e.target.value }))}
                    className="w-full px-4 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={manualData.notes}
                    onChange={(e) => setManualData(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full h-20 px-4 py-2 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] placeholder-[var(--color-textSecondary)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200 resize-none"
                    placeholder="Add notes about this study session..."
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowManualEntry(false)}
                    className="flex-1 py-2 px-4 border border-[var(--color-border)] text-[var(--color-textSecondary)] rounded-xl hover:bg-[var(--color-surface)] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 px-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white rounded-xl hover:shadow-md transition-all duration-200"
                  >
                    Add Session
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Active Timer Component
const ActiveTimer: React.FC<{ session: any }> = ({ session }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (session.is_paused) {
      // If paused, show accumulated time
      setElapsed(session.accumulated_duration || 0);
      return;
    }

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const start = new Date(session.start_time).getTime();
      const currentDuration = Math.floor((now - start) / 1000);
      const totalElapsed = (session.accumulated_duration || 0) + currentDuration;
      setElapsed(totalElapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [session.start_time, session.is_paused, session.accumulated_duration]);

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  return (
    <motion.div
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className={`text-6xl font-mono font-bold mb-4 ${
        session.is_paused 
          ? 'text-[var(--color-warning)]' 
          : 'text-[var(--color-primary)]'
      }`}
    >
      {hours > 0 && `${hours.toString().padStart(2, '0')}:`}
      {minutes.toString().padStart(2, '0')}:
      {seconds.toString().padStart(2, '0')}
      {session.is_paused && (
        <span className="text-2xl ml-2 text-[var(--color-textSecondary)]">
          (Paused)
        </span>
      )}
    </motion.div>
  );
};

// Session Card Component
const SessionCard: React.FC<{
  session: any;
  subjects: any[];
  onDelete: (id: string) => void;
}> = ({ session, subjects, onDelete }) => {
  const subject = subjects.find(s => s.id === session.subject_id);
  const duration = session.duration;
  const hours = Math.floor(duration / 3600);
  const minutes = Math.floor((duration % 3600) / 60);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-xl p-4 hover:shadow-lg transition-all duration-200"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {subject && (
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: subject.color }}
            />
          )}
          <div>
            <h3 className="font-semibold text-[var(--color-text)]">
              {subject?.name || 'Unknown Subject'}
            </h3>
            <p className="text-sm text-[var(--color-textSecondary)]">
              {format(new Date(session.start_time), 'MMM dd, yyyy • HH:mm')}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className="font-semibold text-[var(--color-text)]">
              {hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`}
            </p>
            <p className="text-xs text-[var(--color-textSecondary)] uppercase tracking-wide">
              {session.session_type}
            </p>
          </div>
          <motion.button
            onClick={() => onDelete(session.id)}
            className="text-[var(--color-textSecondary)] hover:text-[var(--color-error)] p-1 rounded transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Trash2 className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
      {session.notes && (
        <div className="mt-2 pt-2 border-t border-[var(--color-border)]">
          <p className="text-sm text-[var(--color-textSecondary)]">{session.notes}</p>
        </div>
      )}
    </motion.div>
  );
};

export default Timer;