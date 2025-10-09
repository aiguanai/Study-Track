-- Create calendar_tasks table for scheduled tasks
CREATE TABLE IF NOT EXISTS calendar_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text DEFAULT '',
  scheduled_date date NOT NULL,
  scheduled_time time,
  duration integer DEFAULT 0, -- Duration in minutes
  task_type text DEFAULT 'task' CHECK (task_type IN ('task', 'study_session', 'break', 'meeting')),
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  color text DEFAULT '#3B82F6',
  is_completed boolean DEFAULT false,
  completed_at timestamptz,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE calendar_tasks ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage own calendar tasks"
  ON calendar_tasks FOR ALL
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_user_id ON calendar_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_scheduled_date ON calendar_tasks(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_task_type ON calendar_tasks(task_type);
CREATE INDEX IF NOT EXISTS idx_calendar_tasks_subject_id ON calendar_tasks(subject_id);

-- Add comments
COMMENT ON TABLE calendar_tasks IS 'Scheduled tasks and study sessions for calendar view';
COMMENT ON COLUMN calendar_tasks.scheduled_date IS 'Date when the task is scheduled';
COMMENT ON COLUMN calendar_tasks.scheduled_time IS 'Time when the task is scheduled (optional)';
COMMENT ON COLUMN calendar_tasks.duration IS 'Duration of the task in minutes';
COMMENT ON COLUMN calendar_tasks.task_type IS 'Type of task: task, study_session, break, meeting';
COMMENT ON COLUMN calendar_tasks.priority IS 'Priority level: low, medium, high';
