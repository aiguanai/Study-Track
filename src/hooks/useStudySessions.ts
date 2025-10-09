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
  is_paused?: boolean;
  paused_at?: string | null;
  accumulated_duration?: number;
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
      
      // Find active session (including paused sessions)
      let active = data?.find(session => session.is_active);
      
      // Check for paused sessions in localStorage
      if (!active) {
        for (const session of data || []) {
          const pausedData = localStorage.getItem(`paused_session_${session.id}`);
          if (pausedData) {
            try {
              const pauseInfo = JSON.parse(pausedData);
              active = {
                ...session,
                is_paused: true,
                paused_at: pauseInfo.paused_at,
                accumulated_duration: pauseInfo.accumulated_duration,
              };
              break;
            } catch (e) {
              // Invalid data, remove it
              localStorage.removeItem(`paused_session_${session.id}`);
            }
          }
        }
      }
      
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
      const currentDuration = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      const accumulatedDuration = (activeSession.accumulated_duration || 0) + currentDuration;

      // For now, we'll use a simple approach: store pause state in local storage
      // and update the session with accumulated duration
      const { error } = await supabase
        .from('study_sessions')
        .update({
          duration: accumulatedDuration,
          // Store pause info in notes field temporarily (until migration is applied)
          notes: `PAUSED_AT:${now.toISOString()}_ACCUMULATED:${accumulatedDuration}`,
        })
        .eq('id', activeSession.id);

      if (error) throw error;

      // Store pause state in localStorage for immediate UI updates
      localStorage.setItem(`paused_session_${activeSession.id}`, JSON.stringify({
        paused_at: now.toISOString(),
        accumulated_duration: accumulatedDuration,
      }));

      // Update local state to reflect paused session
      setActiveSession(prev => prev ? {
        ...prev,
        is_paused: true,
        paused_at: now.toISOString(),
        accumulated_duration: accumulatedDuration,
        duration: accumulatedDuration,
      } : null);

      // Don't call fetchSessions() here as it will override the paused state
      toast.success('Session paused! Click resume when ready to continue.');
    } catch (error) {
      console.error('Error pausing session:', error);
      toast.error('Failed to pause session');
    }
  };

  const resumeSession = async () => {
    if (!activeSession || !activeSession.is_paused) return;

    try {
      const now = new Date();
      
      const { error } = await supabase
        .from('study_sessions')
        .update({
          start_time: now.toISOString(), // Reset start time for new active period
          notes: '', // Clear the pause info from notes
        })
        .eq('id', activeSession.id);

      if (error) throw error;

      // Remove pause state from localStorage
      localStorage.removeItem(`paused_session_${activeSession.id}`);

      // Update local state to reflect resumed session
      setActiveSession(prev => prev ? {
        ...prev,
        is_paused: false,
        paused_at: null,
        start_time: now.toISOString(),
      } : null);

      // Don't call fetchSessions() here as it will override the resumed state
      toast.success('Session resumed! Keep up the great work!');
    } catch (error) {
      console.error('Error resuming session:', error);
      toast.error('Failed to resume session');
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
    resumeSession,
    addManualSession,
    deleteSession,
    refetch: fetchSessions,
  };
}