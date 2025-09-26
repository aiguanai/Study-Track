import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export interface StudySession {
  id: string;
  user_id: string;
  subject_id: string | null;
  start_time: string;
  end_time: string | null;
  duration: number;
  notes: string;
  session_type: 'stopwatch' | 'manual';
  is_active: boolean;
  created_at: string;
  subject?: {
    name: string;
    color: string;
  };
}

export function useStudySessions() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<StudySession | null>(null);
  const { user } = useAuth();

  const fetchSessions = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('study_sessions')
        .select(`
          *,
          subject:subjects (
            name,
            color
          )
        `)
        .eq('user_id', user.id)
        .order('start_time', { ascending: false });

      if (error) throw error;

      console.log('Fetched sessions from database:', data);
      setSessions(data || []);
      
      // Find active session
      const active = data?.find(session => session.is_active);
      setActiveSession(active || null);
      
      console.log('Sessions state updated:', {
        total: data?.length || 0,
        manual: data?.filter(s => s.session_type === 'manual').length || 0,
        automatic: data?.filter(s => s.session_type === 'stopwatch').length || 0
      });
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to load study sessions');
    } finally {
      setLoading(false);
    }
  };

  const startSession = async (subjectId: string) => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('study_sessions')
        .insert({
          user_id: user.id,
          subject_id: subjectId,
          start_time: new Date().toISOString(),
          session_type: 'stopwatch',
          is_active: true,
        })
        .select()
        .single();

      if (error) throw error;

      setActiveSession(data);
      await fetchSessions();
      toast.success('Study session started!');
    } catch (error) {
      console.error('Error starting session:', error);
      toast.error('Failed to start session');
    }
  };

  const stopSession = async (notes: string = '') => {
    if (!activeSession) return;

    try {
      const endTime = new Date();
      const startTime = new Date(activeSession.start_time);
      const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

      const { error } = await supabase
        .from('study_sessions')
        .update({
          end_time: endTime.toISOString(),
          duration,
          notes,
          is_active: false,
        })
        .eq('id', activeSession.id);

      if (error) throw error;

      setActiveSession(null);
      await fetchSessions();
      
      // Show congratulatory message
      const hours = Math.floor(duration / 3600);
      const minutes = Math.floor((duration % 3600) / 60);
      const timeStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
      toast.success(`🎉 Great job! You studied for ${timeStr}!`);
      
      // Check for achievements
      await checkAchievements(duration);
    } catch (error) {
      console.error('Error stopping session:', error);
      toast.error('Failed to stop session');
    }
  };

  const pauseSession = async () => {
    if (!activeSession) return;

    try {
      const now = new Date();
      const startTime = new Date(activeSession.start_time);
      const duration = Math.floor((now.getTime() - startTime.getTime()) / 1000);

      const { error } = await supabase
        .from('study_sessions')
        .update({
          duration,
          is_active: false,
        })
        .eq('id', activeSession.id);

      if (error) throw error;

      setActiveSession(null);
      await fetchSessions();
      toast.success('Session paused! Keep up the good work!');
    } catch (error) {
      console.error('Error pausing session:', error);
      toast.error('Failed to pause session');
    }
  };

  const addManualSession = async (sessionData: {
    subject_id: string;
    start_time: string;
    end_time: string;
    notes?: string;
  }) => {
    if (!user) return;

    console.log('Adding manual session:', sessionData);

    try {
      const startTime = new Date(sessionData.start_time);
      const endTime = new Date(sessionData.end_time);
      const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

      console.log('Manual session calculated duration:', duration, 'seconds');

      const sessionInsert = {
        user_id: user.id,
        subject_id: sessionData.subject_id,
        start_time: sessionData.start_time,
        end_time: sessionData.end_time,
        duration,
        notes: sessionData.notes || '',
        session_type: 'manual',
        is_active: false,
      };

      console.log('Inserting manual session:', sessionInsert);

      const { data, error } = await supabase
        .from('study_sessions')
        .insert(sessionInsert)
        .select();

      if (error) throw error;

      console.log('Manual session inserted successfully:', data);

      await fetchSessions();
      
      const hours = Math.floor(duration / 3600);
      const minutes = Math.floor((duration % 3600) / 60);
      const timeStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
      toast.success(`✨ Manual session added: ${timeStr} of productive study time!`);
      
      await checkAchievements(duration);
    } catch (error) {
      console.error('Error adding manual session:', error);
      toast.error('Failed to add manual session');
    }
  };

  const deleteSession = async (sessionId: string) => {
    try {
      const { error } = await supabase
        .from('study_sessions')
        .delete()
        .eq('id', sessionId);

      if (error) throw error;

      await fetchSessions();
      toast.success('Session deleted successfully');
    } catch (error) {
      console.error('Error deleting session:', error);
      toast.error('Failed to delete session');
    }
  };

  const checkAchievements = async (duration: number) => {
    if (!user) return;

    const hours = duration / 3600;
    let achievements = [];

    if (hours >= 1) {
      achievements.push({
        type: 'study_time',
        title: 'Hour Scholar',
        description: 'Completed a 1-hour study session!',
      });
    }

    if (hours >= 3) {
      achievements.push({
        type: 'study_time',
        title: 'Deep Focus Master',
        description: 'Completed a 3-hour study session!',
      });
    }

    for (const achievement of achievements) {
      await supabase.from('achievements').insert({
        user_id: user.id,
        ...achievement,
      });
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [user]);

  return {
    sessions,
    loading,
    activeSession,
    startSession,
    stopSession,
    pauseSession,
    addManualSession,
    deleteSession,
    refetch: fetchSessions,
  };
}