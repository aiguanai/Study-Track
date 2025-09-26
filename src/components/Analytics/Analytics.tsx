import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts';
import { Calendar, TrendingUp, Target, Download, Filter } from 'lucide-react';
import { useStudySessions } from '../../hooks/useStudySessions';
import { useSubjects } from '../../hooks/useSubjects';
import { format, subDays, startOfDay, endOfDay, eachDayOfInterval } from 'date-fns';
import toast from 'react-hot-toast';

const Analytics: React.FC = () => {
  const { sessions } = useStudySessions();
  const { subjects } = useSubjects();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');

  // Debug logging
  console.log('Analytics Debug:', {
    totalSessions: sessions.length,
    sessions: sessions.map(s => ({
      id: s.id,
      session_type: s.session_type,
      start_time: s.start_time,
      duration: s.duration,
      subject_id: s.subject_id
    })),
    subjects: subjects.length,
    manualSessions: sessions.filter(s => s.session_type === 'manual').length,
    automaticSessions: sessions.filter(s => s.session_type === 'stopwatch').length
  });

  // Display debug info in UI when no sessions are found
  const debugInfo = sessions.length === 0 ? (
    <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded mb-4">
      <strong>Debug Info:</strong> No sessions found. Check browser console for detailed logs.
    </div>
  ) : null;

  // Filter sessions based on time range and subject
  const filteredSessions = useMemo(() => {
    const now = new Date();
    const rangeStart = {
      week: subDays(now, 7),
      month: subDays(now, 30),
      year: subDays(now, 365),
    }[timeRange];

    let filtered = sessions.filter(session => {
      const sessionDate = new Date(session.start_time);
      return sessionDate >= rangeStart && sessionDate <= now;
    });

    if (selectedSubject !== 'all') {
      filtered = filtered.filter(session => session.subject_id === selectedSubject);
    }

    return filtered;
  }, [sessions, timeRange, selectedSubject]);

  // Calculate daily study data
  const dailyData = useMemo(() => {
    const now = new Date();
    const rangeStart = {
      week: subDays(now, 6),
      month: subDays(now, 29),
      year: subDays(now, 364),
    }[timeRange];

    const days = eachDayOfInterval({ start: rangeStart, end: now });
    
    return days.map(day => {
      const dayStart = startOfDay(day);
      const dayEnd = endOfDay(day);
      
      const daySessions = filteredSessions.filter(session => {
        const sessionStart = new Date(session.start_time);
        return sessionStart >= dayStart && sessionStart <= dayEnd;
      });

      const totalMinutes = daySessions.reduce((total, session) => {
        return total + (session.duration / 60);
      }, 0);

      const manualMinutes = daySessions
        .filter(session => session.session_type === 'manual')
        .reduce((total, session) => total + (session.duration / 60), 0);
      
      const automaticMinutes = daySessions
        .filter(session => session.session_type === 'stopwatch')
        .reduce((total, session) => total + (session.duration / 60), 0);

      return {
        date: format(day, timeRange === 'year' ? 'MMM' : 'MMM dd'),
        minutes: Math.round(totalMinutes),
        hours: Math.round(totalMinutes / 60 * 10) / 10,
        sessions: daySessions.length,
        manualMinutes: Math.round(manualMinutes),
        automaticMinutes: Math.round(automaticMinutes),
      };
    });
  }, [filteredSessions, timeRange]);

  // Calculate subject distribution
  const subjectData = useMemo(() => {
    const subjectTotals = new Map();
    
    filteredSessions.forEach(session => {
      const subject = subjects.find(s => s.id === session.subject_id);
      if (subject) {
        const current = subjectTotals.get(subject.id) || { name: subject.name, minutes: 0, color: subject.color };
        current.minutes += session.duration / 60;
        subjectTotals.set(subject.id, current);
      }
    });

    return Array.from(subjectTotals.values()).map(data => ({
      ...data,
      hours: Math.round(data.minutes / 60 * 10) / 10,
    }));
  }, [filteredSessions, subjects]);

  // Calculate stats
  const totalStudyTime = filteredSessions.reduce((total, session) => total + session.duration, 0);
  const totalSessions = filteredSessions.length;
  const averageSessionTime = totalSessions > 0 ? totalStudyTime / totalSessions : 0;
  
  // Calculate session type breakdown
  const manualSessions = filteredSessions.filter(session => session.session_type === 'manual');
  const automaticSessions = filteredSessions.filter(session => session.session_type === 'stopwatch');
  const manualStudyTime = manualSessions.reduce((total, session) => total + session.duration, 0);
  const automaticStudyTime = automaticSessions.reduce((total, session) => total + session.duration, 0);

  const handleExportData = () => {
    const data = {
      timeRange,
      totalStudyTime: Math.round(totalStudyTime / 3600 * 10) / 10,
      totalSessions,
      averageSessionTime: Math.round(averageSessionTime / 60),
      sessionTypeBreakdown: {
        manualSessions: manualSessions.length,
        automaticSessions: automaticSessions.length,
        manualStudyTime: Math.round(manualStudyTime / 3600 * 10) / 10,
        automaticStudyTime: Math.round(automaticStudyTime / 3600 * 10) / 10,
        manualPercentage: totalStudyTime > 0 ? Math.round((manualStudyTime / totalStudyTime) * 100) : 0,
        automaticPercentage: totalStudyTime > 0 ? Math.round((automaticStudyTime / totalStudyTime) * 100) : 0,
      },
      dailyData,
      subjectData,
      sessions: filteredSessions.map(session => ({
        date: format(new Date(session.start_time), 'yyyy-MM-dd HH:mm:ss'),
        subject: subjects.find(s => s.id === session.subject_id)?.name || 'Unknown',
        duration: Math.round(session.duration / 60),
        type: session.session_type,
        notes: session.notes,
      })),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-analytics-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('Analytics data exported successfully!');
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  return (
    <div className="p-6 space-y-8">
      {debugInfo}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-[var(--color-text)] mb-2">Analytics</h1>
          <p className="text-[var(--color-textSecondary)]">
            Visualize your study patterns and progress
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <motion.button
            onClick={handleExportData}
            className="flex items-center space-x-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded-xl hover:bg-[var(--color-primary)]/80 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Download className="w-4 h-4" />
            <span>Export Data</span>
          </motion.button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center space-x-4 bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-xl p-4">
        <Filter className="w-5 h-5 text-[var(--color-textSecondary)]" />
        
        <div className="flex items-center space-x-2">
          <span className="text-[var(--color-text)] font-medium">Time Range:</span>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-1 bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
          >
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
            <option value="year">Last year</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[var(--color-text)] font-medium">Subject:</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-1 bg-[var(--color-background)] border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
          >
            <option value="all">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject.id} value={subject.id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          icon={Calendar}
          title="Total Study Time"
          value={formatDuration(totalStudyTime)}
          subtitle={`Across ${totalSessions} sessions`}
          color="primary"
        />
        <StatsCard
          icon={TrendingUp}
          title="Average Session"
          value={formatDuration(averageSessionTime)}
          subtitle="Per study session"
          color="accent"
        />
        <StatsCard
          icon={Target}
          title="Daily Average"
          value={formatDuration(totalStudyTime / (timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : 365))}
          subtitle={`Over ${timeRange === 'week' ? '7 days' : timeRange === 'month' ? '30 days' : '1 year'}`}
          color="success"
        />
      </div>

      {/* Session Type Breakdown */}
      {totalSessions > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-2xl p-6"
        >
          <h3 className="text-xl font-semibold text-[var(--color-text)] mb-6">Session Type Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[var(--color-background)]/50 border border-[var(--color-border)] rounded-xl p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-4 h-4 rounded-full bg-[var(--color-primary)]" />
                <h4 className="font-semibold text-[var(--color-text)]">Timer Sessions</h4>
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-[var(--color-primary)]">
                  {automaticSessions.length}
                </p>
                <p className="text-sm text-[var(--color-textSecondary)]">
                  {formatDuration(automaticStudyTime)} total time
                </p>
                <p className="text-xs text-[var(--color-textSecondary)]">
                  {totalStudyTime > 0 ? Math.round((automaticStudyTime / totalStudyTime) * 100) : 0}% of total study time
                </p>
              </div>
            </div>
            
            <div className="bg-[var(--color-background)]/50 border border-[var(--color-border)] rounded-xl p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-4 h-4 rounded-full bg-[var(--color-accent)]" />
                <h4 className="font-semibold text-[var(--color-text)]">Manual Sessions</h4>
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-bold text-[var(--color-accent)]">
                  {manualSessions.length}
                </p>
                <p className="text-sm text-[var(--color-textSecondary)]">
                  {formatDuration(manualStudyTime)} total time
                </p>
                <p className="text-xs text-[var(--color-textSecondary)]">
                  {totalStudyTime > 0 ? Math.round((manualStudyTime / totalStudyTime) * 100) : 0}% of total study time
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Daily Study Time Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-2xl p-6"
        >
          <h3 className="text-xl font-semibold text-[var(--color-text)] mb-6">Daily Study Time</h3>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-[var(--color-primary)]" />
              <span className="text-sm text-[var(--color-text)]">Timer Sessions</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-[var(--color-accent)]" />
              <span className="text-sm text-[var(--color-text)]">Manual Sessions</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="date" stroke="var(--color-textSecondary)" />
              <YAxis stroke="var(--color-textSecondary)" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '12px',
                  color: 'var(--color-text)',
                }}
                formatter={(value, name) => [
                  `${value} minutes`,
                  name === 'automaticMinutes' ? 'Timer Sessions' : 'Manual Sessions'
                ]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Bar dataKey="automaticMinutes" stackId="sessions" fill="var(--color-primary)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="manualMinutes" stackId="sessions" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Subject Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-2xl p-6"
        >
          <h3 className="text-xl font-semibold text-[var(--color-text)] mb-6">Subject Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={subjectData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                dataKey="minutes"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
              >
                {subjectData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '12px',
                  color: 'var(--color-text)',
                }}
                formatter={(value: number) => [`${Math.round(value)} minutes`, 'Study Time']}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Study Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-2xl p-6"
      >
        <h3 className="text-xl font-semibold text-[var(--color-text)] mb-6">Study Trend</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={dailyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="date" stroke="var(--color-textSecondary)" />
            <YAxis stroke="var(--color-textSecondary)" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: '12px',
                color: 'var(--color-text)',
              }}
            />
            <Line
              type="monotone"
              dataKey="minutes"
              stroke="var(--color-primary)"
              strokeWidth={3}
              dot={{ fill: 'var(--color-primary)', strokeWidth: 2, r: 6 }}
              activeDot={{ r: 8, stroke: 'var(--color-primary)', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Subject Details */}
      {subjectData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-2xl p-6"
        >
          <h3 className="text-xl font-semibold text-[var(--color-text)] mb-6">Subject Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjectData.map((subject) => (
              <div
                key={subject.name}
                className="bg-[var(--color-background)]/50 border border-[var(--color-border)] rounded-xl p-4"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: subject.color }}
                  />
                  <h4 className="font-semibold text-[var(--color-text)]">{subject.name}</h4>
                </div>
                <p className="text-2xl font-bold text-[var(--color-primary)] mb-1">
                  {subject.hours}h
                </p>
                <p className="text-sm text-[var(--color-textSecondary)]">
                  {Math.round(subject.minutes)} minutes total
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Stats Card Component
const StatsCard: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  value: string;
  subtitle: string;
  color: string;
}> = ({ icon: Icon, title, value, subtitle, color }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-xl p-6 hover:shadow-lg transition-all duration-200"
    whileHover={{ scale: 1.02 }}
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl bg-[var(--color-${color})]/20`}>
        <Icon className={`w-6 h-6 text-[var(--color-${color})]`} />
      </div>
    </div>
    <h3 className="text-sm font-medium text-[var(--color-textSecondary)] mb-1">{title}</h3>
    <p className="text-2xl font-bold text-[var(--color-text)] mb-1">{value}</p>
    <p className="text-sm text-[var(--color-textSecondary)]">{subtitle}</p>
  </motion.div>
);

export default Analytics;