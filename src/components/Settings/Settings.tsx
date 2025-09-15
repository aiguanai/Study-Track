import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Camera, Trash2, Save, Eye, EyeOff, AlertTriangle, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { uploadAvatar, deleteAvatar } from '../../lib/storage';
import toast from 'react-hot-toast';
import MotivationalQuotes from '../MotivationalQuotes/MotivationalQuotes';

interface ProfileData {
  full_name: string;
  avatar_url: string;
  bio: string;
  timezone: string;
  notifications_enabled: boolean;
  email_notifications: boolean;
  study_reminders: boolean;
  break_reminders: boolean;
  daily_goal_minutes: number;
  break_duration_minutes: number;
  long_break_duration_minutes: number;
  pomodoro_sessions: number;
}

const Settings: React.FC = () => {
  const { user, signOut } = useAuth();
  const { theme, setTheme, themes } = useTheme();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    full_name: '',
    avatar_url: '',
    bio: '',
    timezone: 'UTC',
    notifications_enabled: true,
    email_notifications: true,
    study_reminders: true,
    break_reminders: true,
    daily_goal_minutes: 120,
    break_duration_minutes: 5,
    long_break_duration_minutes: 15,
    pomodoro_sessions: 4,
  });

  // Fetch profile data
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) throw error;

        if (data) {
          setProfileData({
            full_name: data.full_name || '',
            avatar_url: data.avatar_url || '',
            bio: data.bio || '',
            timezone: data.timezone || 'UTC',
            notifications_enabled: data.notifications_enabled ?? true,
            email_notifications: data.email_notifications ?? true,
            study_reminders: data.study_reminders ?? true,
            break_reminders: data.break_reminders ?? true,
            daily_goal_minutes: data.daily_goal_minutes || 120,
            break_duration_minutes: data.break_duration_minutes || 5,
            long_break_duration_minutes: data.long_break_duration_minutes || 15,
            pomodoro_sessions: data.pomodoro_sessions || 4,
          });
        }
      } catch (error: any) {
        console.error('Error fetching profile:', error);
        toast.error('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  // Save profile data
  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: profileData.full_name,
          avatar_url: profileData.avatar_url,
          bio: profileData.bio,
          timezone: profileData.timezone,
          notifications_enabled: profileData.notifications_enabled,
          email_notifications: profileData.email_notifications,
          study_reminders: profileData.study_reminders,
          break_reminders: profileData.break_reminders,
          daily_goal_minutes: profileData.daily_goal_minutes,
          break_duration_minutes: profileData.break_duration_minutes,
          long_break_duration_minutes: profileData.long_break_duration_minutes,
          pomodoro_sessions: profileData.pomodoro_sessions,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Settings saved successfully!');
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // Delete account
  const handleDeleteAccount = async () => {
    if (!user || !deletePassword) return;

    try {
      // First, verify the password
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password: deletePassword,
      });

      if (authError) {
        toast.error('Incorrect password');
        return;
      }

      // Delete the user account
      const { error: deleteError } = await supabase.auth.admin.deleteUser(user.id);
      
      if (deleteError) {
        // If admin delete fails, try user deletion
        const { error: userDeleteError } = await supabase.rpc('delete_user');
        if (userDeleteError) throw userDeleteError;
      }

      toast.success('Account deleted successfully');
      await signOut();
    } catch (error: any) {
      console.error('Error deleting account:', error);
      toast.error('Failed to delete account');
    }
  };

  // Update email
  const handleUpdateEmail = async (newEmail: string) => {
    if (!user) return;

    try {
      const { error } = await supabase.auth.updateUser({
        email: newEmail,
      });

      if (error) throw error;

      toast.success('Verification email sent to new address');
    } catch (error: any) {
      console.error('Error updating email:', error);
      toast.error('Failed to update email');
    }
  };

  // Handle avatar upload
  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !event.target.files?.[0]) return;

    const file = event.target.files[0];
    setUploadingAvatar(true);

    try {
      const { data, error } = await uploadAvatar(file, user.id);
      
      if (error) {
        throw error;
      }

      if (data) {
        // Update the profile data with the new avatar URL
        setProfileData(prev => ({
          ...prev,
          avatar_url: data.path
        }));
        
        toast.success('Profile picture updated successfully!');
      }
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      toast.error(error.message || 'Failed to upload profile picture');
    } finally {
      setUploadingAvatar(false);
      // Reset the input
      event.target.value = '';
    }
  };

  // Handle avatar removal
  const handleAvatarRemove = async () => {
    if (!user) return;

    try {
      const { error } = await deleteAvatar(user.id);
      
      if (error) {
        throw error;
      }

      // Update the profile data to remove the avatar URL
      setProfileData(prev => ({
        ...prev,
        avatar_url: ''
      }));
      
      toast.success('Profile picture removed successfully!');
    } catch (error: any) {
      console.error('Error removing avatar:', error);
      toast.error('Failed to remove profile picture');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">Settings</h1>
          <p className="text-[var(--color-textSecondary)]">Manage your account and preferences</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary)]/90 transition-colors flex items-center space-x-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)]"
        >
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-4 flex items-center space-x-2">
            <User className="w-5 h-5" />
            <span>Profile Information</span>
          </h2>

          <div className="space-y-4">
            {/* Profile Picture */}
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-[var(--color-primary)]/20 rounded-full flex items-center justify-center relative">
                {profileData.avatar_url ? (
                  <img
                    src={profileData.avatar_url}
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-[var(--color-primary)]" />
                )}
                {uploadingAvatar && (
                  <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex space-x-2">
                  <label className="px-4 py-2 bg-[var(--color-primary)]/20 text-[var(--color-primary)] rounded-lg hover:bg-[var(--color-primary)]/30 transition-colors flex items-center space-x-2 cursor-pointer disabled:opacity-50" htmlFor="avatar-upload">
                    <Camera className="w-4 h-4" />
                    <span>{uploadingAvatar ? 'Uploading...' : 'Change Photo'}</span>
                  </label>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                  {profileData.avatar_url && (
                    <button
                      onClick={handleAvatarRemove}
                      disabled={uploadingAvatar}
                      className="px-4 py-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/30 transition-colors flex items-center space-x-2 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <p className="text-sm text-[var(--color-textSecondary)]">
                  Click to upload a new profile picture (JPEG, PNG, GIF, WebP - Max 5MB)
                </p>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={profileData.full_name}
                onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] placeholder-[var(--color-inputPlaceholder)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                placeholder="Enter your full name"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Bio
              </label>
              <textarea
                value={profileData.bio}
                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] placeholder-[var(--color-inputPlaceholder)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent resize-none"
                rows={3}
                placeholder="Tell us about yourself"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Email Address
              </label>
              <div className="flex space-x-2">
                <input
                  type="email"
                  value={user?.email || ''}
                  className="flex-1 px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] placeholder-[var(--color-inputPlaceholder)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                  readOnly
                />
                <button
                  onClick={() => {
                    const newEmail = prompt('Enter new email address:');
                    if (newEmail) handleUpdateEmail(newEmail);
                  }}
                  className="px-4 py-3 bg-[var(--color-accent)] text-white rounded-lg hover:bg-[var(--color-accent)]/90 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Theme Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)]"
        >
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-4">
            Theme Selection
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {Object.entries(themes).map(([key, themeData]) => (
              <button
                key={key}
                onClick={() => setTheme(key as any)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  theme === key
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/20'
                    : 'border-[var(--color-border)] hover:border-[var(--color-primary)]/50'
                }`}
              >
                <div className="text-sm font-medium text-[var(--color-text)] mb-1">
                  {themeData.name}
                </div>
                <div className="flex space-x-1">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: themeData.colors.primary }}
                  />
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: themeData.colors.accent }}
                  />
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: themeData.colors.secondary }}
                  />
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Study Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)]"
        >
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-4">
            Study Preferences
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Daily Goal (minutes)
              </label>
              <input
                type="number"
                value={profileData.daily_goal_minutes}
                onChange={(e) => setProfileData({ ...profileData, daily_goal_minutes: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                min="0"
                max="1440"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Break Duration (minutes)
              </label>
              <input
                type="number"
                value={profileData.break_duration_minutes}
                onChange={(e) => setProfileData({ ...profileData, break_duration_minutes: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                min="0"
                max="60"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Long Break Duration (minutes)
              </label>
              <input
                type="number"
                value={profileData.long_break_duration_minutes}
                onChange={(e) => setProfileData({ ...profileData, long_break_duration_minutes: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                min="0"
                max="120"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
                Pomodoro Sessions
              </label>
              <input
                type="number"
                value={profileData.pomodoro_sessions}
                onChange={(e) => setProfileData({ ...profileData, pomodoro_sessions: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                min="1"
                max="20"
              />
            </div>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)]"
        >
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-4">
            Notifications
          </h2>

          <div className="space-y-4">
            {[
              { key: 'notifications_enabled', label: 'Enable Notifications' },
              { key: 'email_notifications', label: 'Email Notifications' },
              { key: 'study_reminders', label: 'Study Reminders' },
              { key: 'break_reminders', label: 'Break Reminders' },
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between">
                <span className="text-[var(--color-text)]">{label}</span>
                <button
                  onClick={() => setProfileData({ ...profileData, [key]: !profileData[key as keyof ProfileData] })}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    profileData[key as keyof ProfileData]
                      ? 'bg-[var(--color-primary)]'
                      : 'bg-[var(--color-border)]'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full transition-transform ${
                      profileData[key as keyof ProfileData] ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Motivational Quotes Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)]"
        >
          <h2 className="text-xl font-semibold text-[var(--color-text)] mb-4">
            Motivational Quotes
          </h2>
          <p className="text-[var(--color-textSecondary)] mb-4">
            Manage your motivational quotes that appear during study sessions.
          </p>
          <MotivationalQuotes showManagement={true} />
        </motion.div>
      </div>

      {/* Danger Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-red-500/10 backdrop-blur-lg rounded-xl p-6 border border-red-500/20"
      >
        <h2 className="text-xl font-semibold text-red-400 mb-4 flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5" />
          <span>Danger Zone</span>
        </h2>

        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-medium text-red-400 mb-2">Delete Account</h3>
            <p className="text-red-300 mb-4">
              This action cannot be undone. This will permanently delete your account and remove all your data.
            </p>
            
            <AnimatePresence>
              {showDeleteConfirm ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-red-300 mb-2">
                      Enter your password to confirm
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={deletePassword}
                        onChange={(e) => setDeletePassword(e.target.value)}
                        className="flex-1 px-4 py-3 rounded-lg border border-red-500/50 bg-red-500/10 text-red-100 placeholder-red-300 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        placeholder="Enter your password"
                      />
                      <button
                        onClick={() => setShowPassword(!showPassword)}
                        className="px-4 py-3 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={handleDeleteAccount}
                      disabled={!deletePassword}
                      className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete Account</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setDeletePassword('');
                      }}
                      className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.div>
              ) : (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-6 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Account</span>
                </button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Settings;
