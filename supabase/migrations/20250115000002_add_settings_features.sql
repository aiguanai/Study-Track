-- Add settings features to profiles table
-- Add columns for profile picture and settings
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS avatar_url text,
ADD COLUMN IF NOT EXISTS bio text,
ADD COLUMN IF NOT EXISTS timezone text DEFAULT 'UTC',
ADD COLUMN IF NOT EXISTS notifications_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS email_notifications boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS study_reminders boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS break_reminders boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS daily_goal_minutes integer DEFAULT 120,
ADD COLUMN IF NOT EXISTS break_duration_minutes integer DEFAULT 5,
ADD COLUMN IF NOT EXISTS long_break_duration_minutes integer DEFAULT 15,
ADD COLUMN IF NOT EXISTS pomodoro_sessions integer DEFAULT 4;

-- Create motivational_quotes table for timer text
CREATE TABLE IF NOT EXISTS motivational_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  text text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on motivational_quotes
ALTER TABLE motivational_quotes ENABLE ROW LEVEL SECURITY;

-- Create policies for motivational_quotes
CREATE POLICY "Users can manage own motivational quotes"
  ON motivational_quotes FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_motivational_quotes_user_id ON motivational_quotes(user_id);
CREATE INDEX IF NOT EXISTS idx_motivational_quotes_active ON motivational_quotes(is_active);

-- Add some default motivational quotes for new users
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

-- Create trigger to add default quotes for new users
DROP TRIGGER IF EXISTS on_profile_created_add_quotes ON profiles;
CREATE TRIGGER on_profile_created_add_quotes
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION add_default_motivational_quotes();

-- Update the existing profile creation function to include new fields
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
