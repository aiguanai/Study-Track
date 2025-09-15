import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, Heart, Smile, Frown, Meh } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface JournalEntry {
  id: string;
  user_id: string;
  title: string;
  content: string;
  mood: string | null;
  created_at: string;
  updated_at: string;
}

const moodOptions = [
  { value: 'happy', label: 'Happy', icon: Smile, color: 'var(--color-success)' },
  { value: 'neutral', label: 'Neutral', icon: Meh, color: 'var(--color-warning)' },
  { value: 'sad', label: 'Sad', icon: Frown, color: 'var(--color-error)' },
  { value: 'excited', label: 'Excited', icon: Heart, color: 'var(--color-primary)' },
];

const Journal: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    mood: '',
  });
  const { user } = useAuth();

  const fetchEntries = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setEntries(data || []);
    } catch (error) {
      console.error('Error fetching entries:', error);
      toast.error('Failed to load journal entries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.title.trim() || !formData.content.trim()) return;

    try {
      if (editingEntry) {
        // Update existing entry
        const { error } = await supabase
          .from('journal_entries')
          .update({
            title: formData.title.trim(),
            content: formData.content.trim(),
            mood: formData.mood || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingEntry.id);

        if (error) throw error;
        toast.success('Journal entry updated!');
      } else {
        // Create new entry
        const { error } = await supabase
          .from('journal_entries')
          .insert({
            user_id: user.id,
            title: formData.title.trim(),
            content: formData.content.trim(),
            mood: formData.mood || null,
          });

        if (error) throw error;
        toast.success('✨ New journal entry created! Great work reflecting on your progress!');
      }

      await fetchEntries();
      setShowEditor(false);
      setEditingEntry(null);
      setFormData({ title: '', content: '', mood: '' });
    } catch (error) {
      console.error('Error saving entry:', error);
      toast.error('Failed to save journal entry');
    }
  };

  const handleEdit = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setFormData({
      title: entry.title,
      content: entry.content,
      mood: entry.mood || '',
    });
    setShowEditor(true);
  };

  const handleDelete = async (entryId: string) => {
    if (!confirm('Are you sure you want to delete this journal entry?')) return;

    try {
      const { error } = await supabase
        .from('journal_entries')
        .delete()
        .eq('id', entryId);

      if (error) throw error;

      await fetchEntries();
      toast.success('Journal entry deleted');
    } catch (error) {
      console.error('Error deleting entry:', error);
      toast.error('Failed to delete journal entry');
    }
  };

  const handleNewEntry = () => {
    setEditingEntry(null);
    setFormData({ title: '', content: '', mood: '' });
    setShowEditor(true);
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-[var(--color-text)] mb-2">Personal Journal</h1>
          <p className="text-[var(--color-textSecondary)]">
            Reflect on your study journey and track your progress
          </p>
        </div>
        <motion.button
          onClick={handleNewEntry}
          className="flex items-center space-x-2 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5" />
          <span>New Entry</span>
        </motion.button>
      </div>

      {/* Motivational Quote */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[var(--color-primary)]/10 to-[var(--color-accent)]/10 backdrop-blur-sm border border-[var(--color-border)] rounded-2xl p-6 text-center"
      >
        <p className="text-lg text-[var(--color-text)] italic mb-2">
          "Reflection is one of the most underused yet powerful tools for success."
        </p>
        <p className="text-sm text-[var(--color-textSecondary)]">
          Take a moment to reflect on your learning journey
        </p>
      </motion.div>

      {/* Journal Entries */}
      <div className="space-y-6">
        {entries.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="w-16 h-16 mx-auto mb-4 bg-[var(--color-primary)]/20 rounded-full flex items-center justify-center">
              <Edit3 className="w-8 h-8 text-[var(--color-primary)]" />
            </div>
            <h3 className="text-xl font-semibold text-[var(--color-text)] mb-2">
              Start Your Journal Journey
            </h3>
            <p className="text-[var(--color-textSecondary)] mb-6">
              Document your thoughts, progress, and insights to enhance your learning experience.
            </p>
            <motion.button
              onClick={handleNewEntry}
              className="bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Write Your First Entry
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {entries.map((entry) => (
              <JournalEntryCard
                key={entry.id}
                entry={entry}
                onEdit={() => handleEdit(entry)}
                onDelete={() => handleDelete(entry.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Editor Modal */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-2xl font-semibold text-[var(--color-text)] mb-6">
                {editingEntry ? 'Edit Entry' : 'New Journal Entry'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                    Title
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-3 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] placeholder-[var(--color-textSecondary)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200"
                    placeholder="What's on your mind today?"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                    How are you feeling?
                  </label>
                  <div className="flex space-x-3">
                    {moodOptions.map((mood) => (
                      <motion.button
                        key={mood.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ 
                          ...prev, 
                          mood: prev.mood === mood.value ? '' : mood.value 
                        }))}
                        className={`flex items-center space-x-2 px-3 py-2 rounded-xl border transition-all duration-200 ${
                          formData.mood === mood.value
                            ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10'
                            : 'border-[var(--color-border)] hover:bg-[var(--color-surface)]'
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <mood.icon className="w-4 h-4" style={{ color: mood.color }} />
                        <span className="text-sm text-[var(--color-text)]">{mood.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[var(--color-text)] text-sm font-medium mb-2">
                    Content
                  </label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                    className="w-full h-64 px-4 py-3 bg-[var(--color-background)] border border-[var(--color-border)] rounded-xl text-[var(--color-text)] placeholder-[var(--color-textSecondary)] focus:border-[var(--color-primary)] focus:ring-1 focus:ring-[var(--color-primary)] transition-all duration-200 resize-none"
                    placeholder="Write about your study session, goals, challenges, or any thoughts you'd like to remember..."
                    required
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditor(false);
                      setEditingEntry(null);
                      setFormData({ title: '', content: '', mood: '' });
                    }}
                    className="flex-1 py-3 px-4 border border-[var(--color-border)] text-[var(--color-textSecondary)] rounded-xl hover:bg-[var(--color-surface)] transition-colors"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    className="flex-1 py-3 px-4 bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)] text-white rounded-xl hover:shadow-md transition-all duration-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {editingEntry ? 'Update Entry' : 'Save Entry'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Journal Entry Card Component
const JournalEntryCard: React.FC<{
  entry: JournalEntry;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ entry, onEdit, onDelete }) => {
  const mood = moodOptions.find(m => m.value === entry.mood);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[var(--color-surface)]/60 backdrop-blur-sm border border-[var(--color-border)] rounded-xl p-6 hover:shadow-lg transition-all duration-200"
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">
            {entry.title}
          </h3>
          <div className="flex items-center space-x-3 text-sm text-[var(--color-textSecondary)]">
            <span>{format(new Date(entry.created_at), 'MMM dd, yyyy')}</span>
            {mood && (
              <div className="flex items-center space-x-1">
                <mood.icon className="w-4 h-4" style={{ color: mood.color }} />
                <span>{mood.label}</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <motion.button
            onClick={onEdit}
            className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10 rounded-lg transition-all duration-200"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Edit3 className="w-4 h-4" />
          </motion.button>
          <motion.button
            onClick={onDelete}
            className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-error)] hover:bg-[var(--color-error)]/10 rounded-lg transition-all duration-200"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Trash2 className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
      
      <p className="text-[var(--color-textSecondary)] line-clamp-3">
        {entry.content}
      </p>
    </motion.div>
  );
};

export default Journal;