# Study Tracker Database Setup

This directory contains the database migrations for the Study Tracker application.

## Quick Setup

### Option 1: Single Migration (Recommended)
Run the complete setup migration in your Supabase SQL Editor:

```sql
-- Copy and paste the contents of:
-- supabase/migrations/20250115000005_complete_setup.sql
```

### Option 2: Individual Migrations
If you prefer to run migrations individually, execute them in this order:

1. `20250911202605_fading_disk.sql` - Core database schema
2. `20250115000000_fix_profile_trigger.sql` - Profile creation trigger
3. `20250115000001_create_todos_table.sql` - Todos table
4. `20250115000002_add_settings_features.sql` - Settings and preferences
5. `20250115000003_add_pause_functionality.sql` - Session pause features
6. `20250115000003_create_avatars_bucket.sql` - Profile picture storage
7. `20250115000004_create_calendar_tasks.sql` - Calendar functionality

## What Gets Created

### Tables
- **profiles** - User profiles with settings and preferences
- **subjects** - Study subjects that users can track
- **study_sessions** - Individual study sessions with timing
- **todos** - Task management system
- **journal_entries** - Personal journal entries
- **achievements** - User achievements and milestones
- **motivational_quotes** - Custom motivational quotes
- **calendar_tasks** - Scheduled tasks and study sessions

### Storage
- **avatars** bucket - For profile picture storage (5MB limit)

### Security
- Row Level Security (RLS) enabled on all tables
- User-specific policies for data access
- Secure file upload policies for avatars

### Features Included
- ✅ User authentication and profiles
- ✅ Study session tracking with pause/resume
- ✅ Todo management
- ✅ Calendar scheduling
- ✅ Journal entries
- ✅ Achievement system
- ✅ Motivational quotes
- ✅ Profile pictures
- ✅ Study preferences and settings
- ✅ Pomodoro timer support

## Environment Variables

After running the migrations, update your `.env.local` file:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Verification

After running the migrations, you should see:
- 8 tables created in your Supabase dashboard
- 1 storage bucket (avatars)
- Multiple security policies
- Database functions and triggers

## Troubleshooting

If you encounter issues:
1. Make sure you're running the migrations in the correct order
2. Check that RLS is enabled on all tables
3. Verify that storage policies are created
4. Ensure all indexes are created for performance

## Support

If you need help with the database setup, check the individual migration files for detailed comments and documentation.
