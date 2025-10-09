import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useStudySessions } from './useStudySessions';
import { useSubjects } from './useSubjects';
import toast from 'react-hot-toast';

export interface CalendarTask {
  id: string;
  user_id: string;
  title: string;
  description: string;
  scheduled_date: string;
  scheduled_time?: string;
  duration: number;
  task_type: 'task' | 'study_session' | 'break' | 'meeting';
  subject_id?: string | null;
  color: string;
  is_completed: boolean;
  completed_at?: string | null;
  priority: 'low' | 'medium' | 'high';
  created_at: string;
  updated_at: string;
  subject?: {
    name: string;
    color: string;
  };
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  duration: number;
  type: 'task' | 'study_session' | 'break' | 'meeting';
  subject?: {
    name: string;
    color: string;
  };
  color: string;
  is_completed: boolean;
  priority: 'low' | 'medium' | 'high';
  is_scheduled: boolean; // true for tasks, false for actual study sessions
}

export function useCalendar() {
  const [tasks, setTasks] = useState<CalendarTask[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { sessions } = useStudySessions();
  const { subjects } = useSubjects();

  const fetchTasks = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('calendar_tasks')
        .select(`
          *,
          subject:subjects (
            name,
            color
          )
        `)
        .eq('user_id', user.id)
        .order('scheduled_date', { ascending: true });

      if (error) throw error;

      setTasks(data || []);
    } catch (error) {
      console.error('Error fetching calendar tasks:', error);
      toast.error('Failed to load calendar tasks');
    } finally {
      setLoading(false);
    }
  };

  const addTask = async (taskData: {
    title: string;
    description?: string;
    scheduled_date: string;
    scheduled_time?: string;
    duration?: number;
    task_type?: 'task' | 'study_session' | 'break' | 'meeting';
    subject_id?: string;
    color?: string;
    priority?: 'low' | 'medium' | 'high';
  }) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('calendar_tasks')
        .insert({
          user_id: user.id,
          title: taskData.title,
          description: taskData.description || '',
          scheduled_date: taskData.scheduled_date,
          scheduled_time: taskData.scheduled_time,
          duration: taskData.duration || 0,
          task_type: taskData.task_type || 'task',
          subject_id: taskData.subject_id,
          color: taskData.color || '#3B82F6',
          priority: taskData.priority || 'medium',
        })
        .select()
        .single();

      if (error) throw error;

      setTasks(prev => [...prev, data]);
      toast.success('Task scheduled successfully!');
      return data;
    } catch (error) {
      console.error('Error adding task:', error);
      toast.error('Failed to schedule task');
    }
  };

  const updateTask = async (id: string, updates: Partial<CalendarTask>) => {
    try {
      const { data, error } = await supabase
        .from('calendar_tasks')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setTasks(prev => prev.map(task => 
        task.id === id ? { ...task, ...data } : task
      ));
      toast.success('Task updated successfully!');
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const deleteTask = async (id: string) => {
    try {
      const { error } = await supabase
        .from('calendar_tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setTasks(prev => prev.filter(task => task.id !== id));
      toast.success('Task deleted successfully');
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task');
    }
  };

  const toggleTaskCompletion = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const isCompleted = !task.is_completed;
    await updateTask(id, {
      is_completed: isCompleted,
      completed_at: isCompleted ? new Date().toISOString() : null,
    });
  };

  // Combine tasks and study sessions into calendar events
  const getCalendarEvents = (startDate: Date, endDate: Date): CalendarEvent[] => {
    const events: CalendarEvent[] = [];

    // Add scheduled tasks
    tasks.forEach(task => {
      const taskDate = new Date(task.scheduled_date);
      if (taskDate >= startDate && taskDate <= endDate) {
        events.push({
          id: task.id,
          title: task.title,
          description: task.description,
          date: task.scheduled_date,
          time: task.scheduled_time || undefined,
          duration: task.duration,
          type: task.task_type,
          subject: task.subject,
          color: task.color,
          is_completed: task.is_completed,
          priority: task.priority,
          is_scheduled: true,
        });
      }
    });

    // Add actual study sessions
    sessions.forEach(session => {
      const sessionDate = new Date(session.start_time);
      if (sessionDate >= startDate && sessionDate <= endDate) {
        events.push({
          id: `session_${session.id}`,
          title: `Study: ${session.subject?.name || 'Unknown Subject'}`,
          description: session.notes || '',
          date: session.start_time.split('T')[0],
          time: session.start_time.split('T')[1]?.split('.')[0] || undefined,
          duration: Math.floor(session.duration / 60), // Convert seconds to minutes
          type: 'study_session',
          subject: session.subject,
          color: session.subject?.color || '#3B82F6',
          is_completed: true, // Study sessions are always "completed"
          priority: 'medium',
          is_scheduled: false,
        });
      }
    });

    return events.sort((a, b) => {
      // Sort by date, then by time
      const dateCompare = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (dateCompare !== 0) return dateCompare;
      
      if (a.time && b.time) {
        return a.time.localeCompare(b.time);
      }
      return 0;
    });
  };

  const getEventsForDate = (date: Date): CalendarEvent[] => {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return getCalendarEvents(startOfDay, endOfDay);
  };

  const getEventsForWeek = (startOfWeek: Date): CalendarEvent[] => {
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return getCalendarEvents(startOfWeek, endOfWeek);
  };

  const getEventsForMonth = (year: number, month: number): CalendarEvent[] => {
    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    return getCalendarEvents(startOfMonth, endOfMonth);
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  return {
    tasks,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    getCalendarEvents,
    getEventsForDate,
    getEventsForWeek,
    getEventsForMonth,
    refetch: fetchTasks,
  };
}
