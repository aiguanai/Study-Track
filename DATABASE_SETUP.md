# Database Setup Instructions

To enable the motivational quotes feature and other new settings, you need to run the database migration.

## Option 1: Using Supabase CLI (Recommended)

1. Make sure Docker is running on your system
2. Run the following commands in your terminal:

```bash
# Start Supabase local development
npx supabase start

# Apply the migration
npx supabase db reset

# Or if you want to apply just the new migration
npx supabase migration up
```

## Option 2: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase/migrations/20250115000002_add_settings_features.sql`
4. Run the SQL script

## Option 3: Manual SQL Execution

If you're using a remote Supabase instance, you can run the SQL from the migration file directly in your Supabase SQL editor.

## What the Migration Adds

- **Profile settings columns**: avatar_url, bio, timezone, notification preferences, study goals
- **Motivational quotes table**: For storing user's motivational quotes
- **Default quotes**: Automatically adds 5 default motivational quotes for new users
- **Updated profile creation**: Enhanced user profile creation with new fields

## Troubleshooting

If you encounter issues:

1. **Docker not running**: Make sure Docker Desktop is installed and running
2. **Permission issues**: Run your terminal as administrator (Windows) or with sudo (Mac/Linux)
3. **Database connection**: Check your Supabase project URL and API key in `.env.local`

## Features That Require Database

- Motivational quotes management in settings
- Profile picture uploads
- Study preferences (daily goals, break durations)
- Notification settings
- Bio and timezone settings

Without the migration, these features will show default values or fallback behavior.
