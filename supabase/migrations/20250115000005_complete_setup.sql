-- Complete Study Tracker Database Setup
-- This migration contains all necessary tables, policies, and functions
-- Run this single migration to set up the entire database schema

-- ==============================================
-- 1. CORE TABLES
-- ==============================================

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name text,
  avatar_url text,
  theme text DEFAULT 'dark',
  bio text,
  timezone text DEFAULT 'UTC',
  notifications_enabled boolean DEFAULT true,
  email_notifications boolean DEFAULT true,
  study_reminders boolean DEFAULT true,
  break_reminders boolean DEFAULT true,
  daily_goal_minutes integer DEFAULT 120,
  break_duration_minutes integer DEFAULT 5,
  long_break_duration_minutes integer DEFAULT 15,
  pomodoro_sessions integer DEFAULT 4,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  color text DEFAULT '#3B82F6',
  created_at timestamptz DEFAULT now()
);

-- Create study_sessions table
CREATE TABLE IF NOT EXISTS study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  start_time timestamptz NOT NULL,
  end_time timestamptz,
  duration integer DEFAULT 0,
  notes text DEFAULT '',
  session_type text DEFAULT 'stopwatch' CHECK (session_type IN ('stopwatch', 'manual')),
  is_active boolean DEFAULT false,
  is_paused boolean DEFAULT false,
  paused_at timestamptz,
  accumulated_duration integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create todos table
CREATE TABLE IF NOT EXISTS todos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  completed boolean DEFAULT false,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  due_date timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create journal_entries table
CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  mood text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  earned_at timestamptz DEFAULT now()
);

-- Create motivational_quotes table
CREATE TABLE IF NOT EXISTS motivational_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  text text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create calendar_tasks table
CREATE TABLE IF NOT EXISTS calendar_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  scheduled_date date NOT NULL,
  scheduled_time time,
  duration integer DEFAULT 0,
  task_type text DEFAULT 'task' CHECK (task_type IN ('task', 'study_session', 'break', 'meeting')),
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  color text DEFAULT '#3B82F6',
  is_completed boolean DEFAULT false,
  completed_at timestamptz,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ==============================================
-- 2. ROW LEVEL SECURITY
-- ==============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE motivational_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_tasks ENABLE ROW LEVEL SECURITY;

-- ==============================================
-- 3. SECURITY POLICIES
-- ==============================================

-- Profiles policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Subjects policies
CREATE POLICY "Users can manage own subjects"
  ON subjects FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Study sessions policies
CREATE POLICY "Users can manage own sessions"
  ON study_sessions FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Todos policies
CREATE POLICY "Users can manage own todos"
  ON todos FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Journal entries policies
CREATE POLICY "Users can manage own journal entries"
  ON journal_entries FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Achievements policies
CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can create achievements"
  ON achievements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Motivational quotes policies
CREATE POLICY "Users can manage own motivational quotes"
  ON motivational_quotes FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Calendar tasks policies
CREATE POLICY "Users can manage own calendar tasks"
  ON calendar_tasks FOR ALL
  TO authenticated
  USING (auth.uid() = user_id);

-- ==============================================
-- 4. STORAGE BUCKET
-- ==============================================

-- Create avatars storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own avatar"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- ==============================================
-- 5. INDEXES FOR PERFORMANCE
-- ==============================================

-- Subjects indexes
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON subjects(user_id);

-- Study sessions indexes
CREATE INDEX IF NOT EXISTS idx_study_sessions_user_id ON study_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_subject_id ON study_sessions(subject_id);
CREATE INDEX IF NOT EXISTS idx_study_sessions_start_time ON study_sessions(start_time);

-- Todos indexes
CREATE INDEX IF NOT EXISTS idx_todos_user_id ON todos(user_id);
CREATE INDEX IF NOT EXISTS idx_todos_completed ON todos(completed);
CREATE INDEX IF NOT EXISTS idx_todos_priority ON todos(priority);
CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos(due_date);
CREATE INDEX IF NOT EXISTS idx_todos_created_at ON todos(created_at);

-- Journal entries indexes
CREATE INDEX IF NOT EXISTS idx_journal_entries_user_id ON journal_entries(user_id);

-- Achievements indexes
CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);

-- Motivational quotes indexes
CREATE INDEX IF NOT EXISTS idx_motivational_quotes_user_id ON motivational_quotes(user_id);
CREATE INDEX IF NOT EXISTS idx_motivational_quotes_active ON motivational_quotes(is_active);

-- Calendar tasks indexes
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_user_id ON calendar_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_scheduled_date ON calendar_tasks(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_task_type ON calendar_tasks(task_type);
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_subject_id ON calendar_tasks(subject_id);

-- ==============================================
-- 6. FUNCTIONS AND TRIGGERS
-- ==============================================

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, full_name, avatar_url, theme)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'avatar_url',
    COALESCE(new.raw_user_meta_data->>'theme', 'dark')
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url),
    theme = COALESCE(EXCLUDED.theme, profiles.theme),
    updated_at = now();
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to add default motivational quotes for new users
CREATE OR REPLACE FUNCTION add_default_motivational_quotes()
RETURNS trigger AS $$
BEGIN
  INSERT INTO motivational_quotes (user_id, text) VALUES
  (NEW.id, 'Stay focused and keep pushing forward!'),
  (NEW.id, 'Every expert was once a beginner.'),
  (NEW.id, 'Success is the sum of small efforts repeated day in and day out.'),
  (NEW.id, 'The only way to do great work is to love what you do.'),
  (NEW.id, 'Don''t watch the clock; do what it does. Keep going.');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

DROP TRIGGER IF EXISTS on_profile_created_add_quotes ON profiles;
CREATE TRIGGER on_profile_created_add_quotes
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION add_default_motivational_quotes();

-- ==============================================
-- 7. COMMENTS FOR DOCUMENTATION
-- ==============================================

COMMENT ON TABLE profiles IS 'User profiles with settings and preferences';
COMMENT ON TABLE subjects IS 'Study subjects that users can track';
COMMENT ON TABLE study_sessions IS 'Individual study sessions with timing and notes';
COMMENT ON TABLE todos IS 'Task management for users';
COMMENT ON TABLE journal_entries IS 'Personal journal entries';
COMMENT ON TABLE achievements IS 'User achievements and milestones';
COMMENT ON TABLE motivational_quotes IS 'Custom motivational quotes for users';
COMMENT ON TABLE calendar_tasks IS 'Scheduled tasks and study sessions for calendar view';

COMMENT ON COLUMN study_sessions.is_paused IS 'Whether the session is currently paused';
COMMENT ON COLUMN study_sessions.paused_at IS 'Timestamp when the session was paused';
COMMENT ON COLUMN study_sessions.accumulated_duration IS 'Total accumulated study time in seconds (excluding paused time)';
COMMENT ON COLUMN calendar_tasks.scheduled_date IS 'Date when the task is scheduled';
COMMENT ON COLUMN calendar_tasks.scheduled_time IS 'Time when the task is scheduled (optional)';
COMMENT ON COLUMN calendar_tasks.duration IS 'Duration of the task in minutes';
COMMENT ON COLUMN calendar_tasks.task_type IS 'Type of task: task, study_session, break, meeting';
COMMENT ON COLUMN calendar_tasks.priority IS 'Priority level: low, medium, high';
