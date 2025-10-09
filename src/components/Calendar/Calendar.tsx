import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon,
  Clock,
  CheckCircle,
  Circle,
  BookOpen,
  Briefcase,
  Coffee,
  Users
} from 'lucide-react';
import { useCalendar, CalendarEvent } from '../../hooks/useCalendar';
import { useSubjects } from '../../hooks/useSubjects';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays, getDay } from 'date-fns';

type ViewMode = 'month' | 'week' | 'day';

const Calendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [showAddTask, setShowAddTask] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const { 
    tasks, 
    loading, 
    addTask, 
    updateTask, 
    deleteTask, 
    toggleTaskCompletion,
    getEventsForDate,
    getEventsForWeek,
    getEventsForMonth 
  } = useCalendar();
  const { subjects } = useSubjects();

  const getTaskTypeIcon = (type: string) => {
    switch (type) {
      case 'study_session':
        return <BookOpen className="w-4 h-4" />;
      case 'meeting':
        return <Users className="w-4 h-4" />;
      case 'break':
        return <Coffee className="w-4 h-4" />;
      default:
        return <Briefcase className="w-4 h-4" />;
    }
  };

  const getTaskTypeColor = (type: string, subjectColor?: string, eventColor?: string) => {
    switch (type) {
      case 'study_session':
        // Use subject color if available, otherwise use event color, otherwise use theme primary
        const color = subjectColor || eventColor;
        if (color) {
          // Use the subject/event color for both background and text
          return `bg-[${color}]/20 text-[${color}] border-[${color}]/30`;
        }
        return 'bg-[var(--color-primary)]/20 text-[var(--color-primary)] border-[var(--color-primary)]/30';
      case 'meeting':
        return 'bg-[var(--color-accent)]/20 text-[var(--color-accent)] border-[var(--color-accent)]/30';
      case 'break':
        return 'bg-[var(--color-success)]/20 text-[var(--color-success)] border-[var(--color-success)]/30';
      default:
        return 'bg-[var(--color-surface)]/60 text-[var(--color-text)] border-[var(--color-border)]';
    }
  };

  const getTaskTypeStyle = (type: string, subjectColor?: string, eventColor?: string) => {
    switch (type) {
      case 'study_session':
        const color = subjectColor || eventColor;
        if (color) {
          return {
            backgroundColor: `${color}20`, // 20% opacity
            color: color,
            borderColor: `${color}50`, // 50% opacity
          };
        }
        return {};
      default:
        return {};
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    if (viewMode === 'month') {
      setCurrentDate(direction === 'next' ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(direction === 'next' ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
    } else {
      setCurrentDate(direction === 'next' ? addDays(currentDate, 1) : subDays(currentDate, 1));
    }
  };

  const getDayStudyTime = (dayEvents: any[]) => {
    const studySessions = dayEvents.filter(event => event.type === 'study_session');
    const totalMinutes = studySessions.reduce((total, session) => total + (session.duration || 0), 0);
    return totalMinutes;
  };

  const formatStudyTime = (minutes: number) => {
    if (minutes === 0) return '';
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });
    const monthEvents = getEventsForMonth(currentDate.getFullYear(), currentDate.getMonth());

    return (
      <div className="grid grid-cols-7 gap-1">
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="p-2 text-center text-sm font-medium text-[var(--color-textSecondary)] bg-[var(--color-surface)]/90 rounded">
            {day}
          </div>
        ))}
        
        {/* Calendar days */}
        {days.map(day => {
          const dayEvents = monthEvents.filter(event => isSameDay(new Date(event.date), day));
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isToday = isSameDay(day, new Date());
          
          return (
            <motion.div
              key={day.toISOString()}
              className={`min-h-[120px] p-2 border border-[var(--color-border)] rounded-lg cursor-pointer transition-all duration-200 ${
                isCurrentMonth 
                  ? 'bg-[var(--color-surface)] hover:bg-[var(--color-surface)]/90' 
                  : 'bg-[var(--color-surface)]/60 text-[var(--color-textSecondary)]'
              } ${isToday ? 'ring-2 ring-[var(--color-primary)] bg-[var(--color-primary)]/20' : ''}`}
              onClick={() => setSelectedDate(day)}
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex justify-between items-center mb-2">
                <span className={`text-sm font-medium ${isToday ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)]'}`}>
                  {format(day, 'd')}
                </span>
                {dayEvents.length > 0 && (
                  <span className="text-xs bg-[var(--color-primary)]/20 text-[var(--color-primary)] px-2 py-1 rounded-full">
                    {dayEvents.length}
                  </span>
                )}
              </div>
              
              {/* Study time display */}
              {(() => {
                const studyTime = getDayStudyTime(dayEvents);
                return studyTime > 0 && (
                  <div className="mb-2">
                    <span className="text-xs bg-[var(--color-success)]/20 text-[var(--color-success)] px-2 py-1 rounded-full">
                      📚 {formatStudyTime(studyTime)}
                    </span>
                  </div>
                );
              })()}
              
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map(event => (
                  <motion.div
                    key={event.id}
                    className={`text-xs p-1 rounded border ${event.type === 'study_session' ? '' : getTaskTypeColor(event.type, event.subject?.color, event.color)} truncate`}
                    style={event.type === 'study_session' ? getTaskTypeStyle(event.type, event.subject?.color, event.color) : {}}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEvent(event);
                    }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="flex items-center space-x-1">
                      {getTaskTypeIcon(event.type)}
                      <span className="truncate">{event.title}</span>
                    </div>
                  </motion.div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-[var(--color-textSecondary)] text-center">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(currentDate);
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    const weekEvents = getEventsForWeek(weekStart);

    return (
      <div className="grid grid-cols-7 gap-4">
        {days.map(day => {
          const dayEvents = weekEvents.filter(event => isSameDay(new Date(event.date), day));
          const isToday = isSameDay(day, new Date());
          
          return (
            <motion.div
              key={day.toISOString()}
              className={`min-h-[400px] p-4 border border-[var(--color-border)] rounded-lg ${
                isToday ? 'ring-2 ring-[var(--color-primary)] bg-[var(--color-primary)]/20' : 'bg-[var(--color-surface)]'
              }`}
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex justify-between items-center mb-4">
                <div>
                  <div className={`text-sm font-medium ${isToday ? 'text-[var(--color-primary)]' : 'text-[var(--color-textSecondary)]'}`}>
                    {format(day, 'EEE')}
                  </div>
                  <div className={`text-lg font-bold ${isToday ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)]'}`}>
                    {format(day, 'd')}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedDate(day);
                    setShowAddTask(true);
                  }}
                  className="p-1 text-[var(--color-textSecondary)] hover:text-[var(--color-primary)] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              {/* Study time display */}
              {(() => {
                const studyTime = getDayStudyTime(dayEvents);
                return studyTime > 0 && (
                  <div className="mb-3">
                    <span className="text-xs bg-[var(--color-success)]/20 text-[var(--color-success)] px-2 py-1 rounded-full">
                      📚 {formatStudyTime(studyTime)}
                    </span>
                  </div>
                );
              })()}
              
              <div className="space-y-2">
                {dayEvents.map(event => (
                  <motion.div
                    key={event.id}
                    className={`p-2 rounded border ${event.type === 'study_session' ? '' : getTaskTypeColor(event.type, event.subject?.color, event.color)} cursor-pointer`}
                    style={event.type === 'study_session' ? getTaskTypeStyle(event.type, event.subject?.color, event.color) : {}}
                    onClick={() => setSelectedEvent(event)}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getTaskTypeIcon(event.type)}
                        <span className="text-sm font-medium truncate">{event.title}</span>
                      </div>
                      {event.is_scheduled && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTaskCompletion(event.id);
                          }}
                          className="text-[var(--color-textSecondary)] hover:text-[var(--color-success)] transition-colors"
                        >
                          {event.is_completed ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <Circle className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                    {event.time && (
                        <div className="text-xs text-[var(--color-textSecondary)] mt-1 flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{event.time}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  const renderDayView = () => {
    const dayEvents = getEventsForDate(currentDate);
    const isToday = isSameDay(currentDate, new Date());

    // Generate time slots from 6 AM to 11 PM
    const timeSlots = [];
    for (let hour = 6; hour <= 23; hour++) {
      timeSlots.push(hour);
    }

    // Get current time for today
    const now = new Date();
    const currentHour = isToday ? now.getHours() : null;
    const currentMinute = isToday ? now.getMinutes() : null;

    // Sort events by time
    const sortedEvents = [...dayEvents].sort((a, b) => {
      if (!a.time && !b.time) return 0;
      if (!a.time) return 1;
      if (!b.time) return -1;
      return a.time.localeCompare(b.time);
    });

    // Study time display
    const studyTime = getDayStudyTime(dayEvents);

    return (
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className={`p-4 border border-[var(--color-border)] rounded-lg mb-4 ${
          isToday ? 'ring-2 ring-[var(--color-primary)] bg-[var(--color-primary)]/20' : 'bg-[var(--color-surface)]'
        }`}>
          <div className="flex justify-between items-center">
            <div>
              <div className={`text-sm font-medium ${isToday ? 'text-[var(--color-primary)]' : 'text-[var(--color-textSecondary)]'}`}>
                {format(currentDate, 'EEEE')}
              </div>
              <div className={`text-2xl font-bold ${isToday ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)]'}`}>
                {format(currentDate, 'MMMM d, yyyy')}
              </div>
              {studyTime > 0 && (
                <div className="mt-2">
                  <span className="text-sm bg-[var(--color-success)]/20 text-[var(--color-success)] px-3 py-1 rounded-full">
                    📚 Total Study Time: {formatStudyTime(studyTime)}
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => {
                setSelectedDate(currentDate);
                setShowAddTask(true);
              }}
              className="flex items-center space-x-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded-lg hover:bg-[var(--color-primary)]/80 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Timeline Grid */}
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg overflow-hidden">
          <div className="grid grid-cols-[80px_1fr]">
            {/* Time column */}
            <div className="border-r border-[var(--color-border)]">
              {timeSlots.map(hour => (
                <div key={hour} className="h-16 border-b border-[var(--color-border)]/50 flex items-start justify-end pr-3 pt-1">
                  <span className="text-xs text-[var(--color-textSecondary)]">
                    {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                  </span>
                </div>
              ))}
            </div>

            {/* Events column */}
            <div className="relative">
              {/* Current time indicator for today */}
              {isToday && currentHour !== null && currentHour >= 6 && currentHour <= 23 && (
                <div 
                  className="absolute left-0 right-0 z-10 pointer-events-none"
                  style={{ 
                    top: `${((currentHour - 6) * 64) + (currentMinute || 0) * (64 / 60)}px` 
                  }}
                >
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-red-500 rounded-full -ml-1.5"></div>
                    <div className="h-0.5 bg-red-500 flex-1"></div>
                  </div>
                </div>
              )}

              {/* Time slots background */}
              {timeSlots.map(hour => (
                <div key={hour} className="h-16 border-b border-[var(--color-border)]/30 hover:bg-[var(--color-surface)]/80 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedDate(currentDate);
                    setShowAddTask(true);
                  }}>
                </div>
              ))}

              {/* Events positioned by time */}
              {sortedEvents.map(event => {
                if (!event.time) return null;
                
                const [timeStr] = event.time.split('.');
                const [hours, minutes] = timeStr.split(':').map(Number);
                const hour24 = hours + (event.time.includes('PM') && hours !== 12 ? 12 : 0) - (event.time.includes('AM') && hours === 12 ? 12 : 0);
                
                if (hour24 < 6 || hour24 > 23) return null;

                const topPosition = ((hour24 - 6) * 64) + (minutes * (64 / 60));
                const duration = event.duration || 60; // Default 1 hour if no duration
                const height = Math.max(32, (duration / 60) * 64); // Minimum 32px height

                return (
                  <motion.div
                    key={event.id}
                    className="absolute left-1 right-1 rounded border cursor-pointer shadow-sm"
                    style={{
                      top: `${topPosition}px`,
                      height: `${height}px`,
                      ...(event.type === 'study_session' ? getTaskTypeStyle(event.type, event.subject?.color, event.color) : {})
                    }}
                    onClick={() => setSelectedEvent(event)}
                    whileHover={{ scale: 1.02 }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <div className="p-2 h-full flex flex-col justify-between">
                      <div className="flex items-center space-x-2">
                        {getTaskTypeIcon(event.type)}
                        <span className="text-sm font-medium truncate">{event.title}</span>
                      </div>
                      <div className="text-xs text-[var(--color-textSecondary)]">
                        {event.time} • {event.duration ? `${event.duration}m` : '1h'}
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Events without time (all-day events) */}
              {sortedEvents.filter(event => !event.time).length > 0 && (
                <div className="border-b border-[var(--color-border)] p-2 bg-[var(--color-surface)]/80">
                  <div className="text-xs font-medium text-[var(--color-textSecondary)] mb-2">All Day</div>
                  <div className="space-y-1">
                    {sortedEvents.filter(event => !event.time).map(event => (
                      <motion.div
                        key={event.id}
                        className={`p-2 rounded border cursor-pointer ${event.type === 'study_session' ? '' : getTaskTypeColor(event.type, event.subject?.color, event.color)}`}
                        style={event.type === 'study_session' ? getTaskTypeStyle(event.type, event.subject?.color, event.color) : {}}
                        onClick={() => setSelectedEvent(event)}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="flex items-center space-x-2">
                          {getTaskTypeIcon(event.type)}
                          <span className="text-sm font-medium truncate">{event.title}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-3 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--color-textSecondary)]">Loading calendar...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <h1 className="text-3xl font-bold text-[var(--color-text)]">Calendar</h1>
          <div className="flex bg-[var(--color-surface)]/90 rounded-lg p-1">
            {(['month', 'week', 'day'] as ViewMode[]).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors capitalize ${
                  viewMode === mode
                    ? 'bg-[var(--color-background)] text-[var(--color-primary)] shadow-sm'
                    : 'text-[var(--color-textSecondary)] hover:text-[var(--color-text)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => navigateDate('prev')}
              className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-text)] transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-semibold text-[var(--color-text)] min-w-[200px] text-center">
              {viewMode === 'month' && format(currentDate, 'MMMM yyyy')}
              {viewMode === 'week' && `${format(startOfWeek(currentDate), 'MMM d')} - ${format(endOfWeek(currentDate), 'MMM d, yyyy')}`}
              {viewMode === 'day' && format(currentDate, 'MMMM d, yyyy')}
            </h2>
            <button
              onClick={() => navigateDate('next')}
              className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-text)] transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-4 py-2 text-sm font-medium text-[var(--color-textSecondary)] hover:text-[var(--color-text)] transition-colors"
          >
            Today
          </button>
        </div>
      </div>

      {/* Calendar Content */}
      <motion.div
        key={`${viewMode}-${currentDate.toISOString()}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {viewMode === 'month' && renderMonthView()}
        {viewMode === 'week' && renderWeekView()}
        {viewMode === 'day' && renderDayView()}
      </motion.div>

      {/* Add Task Modal */}
      <AnimatePresence>
        {showAddTask && (
          <AddTaskModal
            selectedDate={selectedDate || currentDate}
            subjects={subjects}
            onClose={() => {
              setShowAddTask(false);
              setSelectedDate(null);
            }}
            onSave={addTask}
          />
        )}
      </AnimatePresence>

      {/* Event Details Modal */}
      <AnimatePresence>
        {selectedEvent && (
          <EventDetailsModal
            event={selectedEvent}
            onClose={() => setSelectedEvent(null)}
            onUpdate={updateTask}
            onDelete={deleteTask}
            onToggleCompletion={toggleTaskCompletion}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// Add Task Modal Component
const AddTaskModal: React.FC<{
  selectedDate: Date;
  subjects: any[];
  onClose: () => void;
  onSave: (taskData: any) => void;
}> = ({ selectedDate, subjects, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    scheduled_date: format(selectedDate, 'yyyy-MM-dd'),
    scheduled_time: '',
    duration: 60,
    task_type: 'task' as const,
    subject_id: '',
    color: '#3B82F6',
    priority: 'medium' as const,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    onSave({
      ...formData,
      subject_id: formData.subject_id || null,
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[var(--color-surface)]/95 border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-semibold text-[var(--color-text)] mb-4">Schedule Task</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--color-surface)]/80 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]"
              placeholder="Enter task title"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 bg-[var(--color-surface)]/80 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]"
              placeholder="Enter task description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Date</label>
              <input
                type="date"
                value={formData.scheduled_date}
                onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--color-surface)]/80 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Time</label>
              <input
                type="time"
                value={formData.scheduled_time}
                onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--color-surface)]/80 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Type</label>
              <select
                value={formData.task_type}
                onChange={(e) => setFormData({ ...formData, task_type: e.target.value as any })}
                className="w-full px-3 py-2 bg-[var(--color-surface)]/80 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]"
              >
                <option value="task">Task</option>
                <option value="study_session">Study Session</option>
                <option value="meeting">Meeting</option>
                <option value="break">Break</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                className="w-full px-3 py-2 bg-[var(--color-surface)]/80 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {formData.task_type === 'study_session' && (
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Subject</label>
              <select
                value={formData.subject_id}
                onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                className="w-full px-3 py-2 bg-[var(--color-surface)]/80 border border-[var(--color-border)] rounded-lg text-[var(--color-text)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)]"
              >
                <option value="">Select subject</option>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-[var(--color-border)] text-[var(--color-text)] rounded-lg hover:bg-[var(--color-surface)]/50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 px-4 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary)]/80 transition-colors"
            >
              Schedule Task
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

// Event Details Modal Component
const EventDetailsModal: React.FC<{
  event: CalendarEvent;
  onClose: () => void;
  onUpdate: (id: string, updates: any) => void;
  onDelete: (id: string) => void;
  onToggleCompletion: (id: string) => void;
}> = ({ event, onClose, onUpdate, onDelete, onToggleCompletion }) => {
  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(event.id);
      onClose();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[var(--color-surface)]/95 border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-[var(--color-text)]">{event.title}</h3>
          <button
            onClick={onClose}
            className="text-[var(--color-textSecondary)] hover:text-[var(--color-text)] transition-colors"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          {event.description && (
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Description</label>
              <p className="text-[var(--color-textSecondary)]">{event.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Date</label>
              <p className="text-[var(--color-textSecondary)]">{format(new Date(event.date), 'MMM d, yyyy')}</p>
            </div>
            {event.time && (
              <div>
                <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Time</label>
                <p className="text-[var(--color-textSecondary)]">{event.time}</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Type</label>
              <p className="text-gray-600 capitalize">{event.type.replace('_', ' ')}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Priority</label>
              <p className="text-gray-600 capitalize">{event.priority}</p>
            </div>
          </div>

          {event.subject && (
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-1">Subject</label>
              <p className="text-[var(--color-textSecondary)]">{event.subject.name}</p>
            </div>
          )}

          {event.is_scheduled && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onToggleCompletion(event.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                  event.is_completed
                    ? 'bg-[var(--color-success)]/20 text-[var(--color-success)] hover:bg-[var(--color-success)]/30'
                    : 'bg-[var(--color-surface)]/60 text-[var(--color-text)] hover:bg-[var(--color-surface)]/80'
                }`}
              >
                {event.is_completed ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <Circle className="w-4 h-4" />
                )}
                <span>{event.is_completed ? 'Completed' : 'Mark Complete'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex space-x-3 mt-6">
          {event.is_scheduled && (
            <button
              onClick={handleDelete}
              className="flex-1 py-2 px-4 border border-[var(--color-error)] text-[var(--color-error)] rounded-lg hover:bg-[var(--color-error)]/10 transition-colors"
            >
              Delete
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 py-2 px-4 bg-[var(--color-surface)] text-[var(--color-text)] rounded-lg hover:bg-[var(--color-surface)]/80 transition-colors"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Calendar;
