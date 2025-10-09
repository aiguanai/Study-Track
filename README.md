# 📚 Study Tracker

A comprehensive study management application built with React, TypeScript, and Supabase. Track your study sessions, manage todos, schedule tasks, and maintain a study journal all in one place.

## ✨ Features

- **🎯 Study Session Tracking** - Start, pause, resume, and stop study sessions
- **📊 Analytics Dashboard** - View your study statistics and progress
- **📅 Calendar Integration** - Schedule tasks and view study sessions
- **✅ Todo Management** - Organize your tasks with priorities and due dates
- **📝 Study Journal** - Reflect on your learning journey
- **🎨 Multiple Themes** - Choose from various color themes
- **👤 Profile Management** - Customize your profile with pictures and settings
- **🍅 Pomodoro Timer** - Built-in Pomodoro technique support
- **📈 Goal Tracking** - Set and track daily study goals
- **💬 Motivational Quotes** - Custom quotes to keep you motivated

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/studtrack.git
cd studtrack
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Supabase Database

#### Option A: Complete Setup (Recommended)
1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to your Supabase dashboard → SQL Editor
3. Copy and paste the contents of `supabase/migrations/20250115000005_complete_setup.sql`
4. Run the migration

#### Option B: Individual Migrations
Run the migrations in order:
1. `20250911202605_fading_disk.sql`
2. `20250115000000_fix_profile_trigger.sql`
3. `20250115000001_create_todos_table.sql`
4. `20250115000002_add_settings_features.sql`
5. `20250115000003_add_pause_functionality.sql`
6. `20250115000003_create_avatars_bucket.sql`
7. `20250115000004_create_calendar_tasks.sql`

### 4. Environment Variables
Create a `.env.local` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:5173` to see your application!

## 🗄️ Database Schema

The application uses the following main tables:

- **profiles** - User profiles with settings
- **subjects** - Study subjects
- **study_sessions** - Study session records
- **todos** - Task management
- **journal_entries** - Personal journal
- **calendar_tasks** - Scheduled tasks
- **motivational_quotes** - Custom quotes
- **achievements** - User achievements

## 🎨 Themes

The application supports multiple themes:
- Dark
- Light
- Ocean
- Forest
- Sunset
- And more...

## 📱 Features Overview

### Dashboard
- Welcome message with user's name
- Study statistics and progress
- Quick start subjects
- Active session display
- Daily goal tracking

### Timer
- Start/stop study sessions
- Pause/resume functionality
- Pomodoro mode with custom settings
- Break reminders
- Subject selection

### Calendar
- Month, week, and day views
- Google Calendar-style day view
- Task scheduling
- Study session display
- Time-based positioning

### Todos
- Create and manage tasks
- Priority levels
- Due dates
- Completion tracking

### Analytics
- Study time statistics
- Weekly/monthly progress
- Subject breakdown
- Achievement tracking

### Settings
- Profile management
- Theme selection
- Study preferences
- Notification settings
- Motivational quotes management

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **State Management**: React Context, Custom Hooks
- **Date Handling**: date-fns
- **Notifications**: react-hot-toast

## 📁 Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard/      # Dashboard components
│   ├── Timer/         # Timer components
│   ├── Calendar/      # Calendar components
│   ├── Layout/        # Layout components
│   └── ...
├── contexts/          # React contexts
├── hooks/             # Custom hooks
├── lib/              # Utilities and configurations
└── pages/            # Page components
```

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Code Structure
- **Components**: Reusable UI components
- **Hooks**: Custom React hooks for data management
- **Contexts**: Global state management
- **Pages**: Route-level components

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel/Netlify
1. Connect your repository
2. Set environment variables
3. Deploy!

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues:
1. Check the database setup in `supabase/README.md`
2. Verify your environment variables
3. Ensure all migrations are run
4. Check the browser console for errors

## 🎯 Roadmap

- [ ] Mobile app (React Native)
- [ ] Study groups and collaboration
- [ ] Advanced analytics
- [ ] Study streak rewards
- [ ] Export/import functionality
- [ ] API for third-party integrations

---

**Happy Studying! 📚✨**
