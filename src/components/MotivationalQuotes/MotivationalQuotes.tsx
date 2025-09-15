import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit3, Trash2, RotateCcw, Quote } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export interface MotivationalQuote {
  id: string;
  text: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface MotivationalQuotesProps {
  onQuoteSelect?: (quote: string) => void;
  selectedQuote?: string;
  showManagement?: boolean;
}

const MotivationalQuotes: React.FC<MotivationalQuotesProps> = ({
  onQuoteSelect,
  selectedQuote,
  showManagement = false
}) => {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<MotivationalQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [newQuote, setNewQuote] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // Fetch quotes
  const fetchQuotes = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('motivational_quotes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Database error:', error);
        // If table doesn't exist, show default quotes
        if (error.message?.includes('relation "motivational_quotes" does not exist')) {
          setQuotes([
            { id: '1', text: 'Stay focused and keep pushing forward!', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
            { id: '2', text: 'Every expert was once a beginner.', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
            { id: '3', text: 'Success is the sum of small efforts repeated day in and day out.', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          ]);
        } else {
          throw error;
        }
      } else {
        setQuotes(data || []);
      }
    } catch (error: any) {
      console.error('Error fetching quotes:', error);
      toast.error('Failed to load quotes. Using default quotes.');
      // Set some default quotes as fallback
      setQuotes([
        { id: '1', text: 'Stay focused and keep pushing forward!', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: '2', text: 'Every expert was once a beginner.', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
        { id: '3', text: 'Success is the sum of small efforts repeated day in and day out.', is_active: true, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, [user]);

  // Add new quote
  const addQuote = async () => {
    if (!user || !newQuote.trim()) return;

    try {
      const { data, error } = await supabase
        .from('motivational_quotes')
        .insert({
          user_id: user.id,
          text: newQuote.trim(),
          is_active: true
        })
        .select()
        .single();

      if (error) {
        console.error('Database error:', error);
        if (error.message?.includes('relation "motivational_quotes" does not exist')) {
          toast.error('Database not set up yet. Please run the migration first.');
          return;
        }
        throw error;
      }

      setQuotes([data, ...quotes]);
      setNewQuote('');
      toast.success('Quote added successfully!');
    } catch (error: any) {
      console.error('Error adding quote:', error);
      toast.error('Failed to add quote. Please try again later.');
    }
  };

  // Update quote
  const updateQuote = async (id: string) => {
    if (!user || !editingText.trim()) return;

    try {
      const { error } = await supabase
        .from('motivational_quotes')
        .update({
          text: editingText.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      setQuotes(quotes.map(q => 
        q.id === id ? { ...q, text: editingText.trim(), updated_at: new Date().toISOString() } : q
      ));
      setEditingId(null);
      setEditingText('');
      toast.success('Quote updated!');
    } catch (error: any) {
      console.error('Error updating quote:', error);
      toast.error('Failed to update quote');
    }
  };

  // Delete quote
  const deleteQuote = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('motivational_quotes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setQuotes(quotes.filter(q => q.id !== id));
      toast.success('Quote deleted');
    } catch (error: any) {
      console.error('Error deleting quote:', error);
      toast.error('Failed to delete quote');
    }
  };

  // Toggle quote active status
  const toggleQuote = async (id: string) => {
    if (!user) return;

    try {
      const quote = quotes.find(q => q.id === id);
      if (!quote) return;

      const { error } = await supabase
        .from('motivational_quotes')
        .update({
          is_active: !quote.is_active,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      setQuotes(quotes.map(q => 
        q.id === id ? { ...q, is_active: !q.is_active, updated_at: new Date().toISOString() } : q
      ));
    } catch (error: any) {
      console.error('Error toggling quote:', error);
      toast.error('Failed to update quote');
    }
  };

  // Get random active quote
  const getRandomQuote = () => {
    const activeQuotes = quotes.filter(q => q.is_active);
    if (activeQuotes.length === 0) return null;
    return activeQuotes[Math.floor(Math.random() * activeQuotes.length)];
  };

  const activeQuotes = quotes.filter(q => q.is_active);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32">
        <div className="w-6 h-6 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Quote Display */}
      {!showManagement && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)] text-center"
        >
          <div className="flex items-center justify-center mb-4">
            <Quote className="w-6 h-6 text-[var(--color-primary)] mr-2" />
            <h3 className="text-lg font-semibold text-[var(--color-text)]">Motivational Quote</h3>
          </div>
          
          {selectedQuote ? (
            <motion.p
              key={selectedQuote}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[var(--color-text)] text-lg italic leading-relaxed"
            >
              "{selectedQuote}"
            </motion.p>
          ) : activeQuotes.length > 0 ? (
            <motion.p
              key={getRandomQuote()?.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[var(--color-text)] text-lg italic leading-relaxed"
            >
              "{getRandomQuote()?.text}"
            </motion.p>
          ) : (
            <p className="text-[var(--color-textSecondary)] italic">
              No motivational quotes available. Add some in settings!
            </p>
          )}
          
          {activeQuotes.length > 0 && onQuoteSelect && (
            <button
              onClick={() => {
                const randomQuote = getRandomQuote();
                if (randomQuote && onQuoteSelect) {
                  onQuoteSelect(randomQuote.text);
                }
              }}
              className="mt-4 px-4 py-2 bg-[var(--color-primary)]/20 text-[var(--color-primary)] rounded-lg hover:bg-[var(--color-primary)]/30 transition-colors flex items-center space-x-2 mx-auto"
            >
              <RotateCcw className="w-4 h-4" />
              <span>New Quote</span>
            </button>
          )}
        </motion.div>
      )}

      {/* Quote Management */}
      {showManagement && (
        <div className="space-y-4">
          {/* Add New Quote */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)]"
          >
            <h3 className="text-lg font-semibold text-[var(--color-text)] mb-4 flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Add New Quote</span>
            </h3>
            
            <div className="flex space-x-2">
              <input
                type="text"
                value={newQuote}
                onChange={(e) => setNewQuote(e.target.value)}
                placeholder="Enter a motivational quote..."
                className="flex-1 px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] placeholder-[var(--color-inputPlaceholder)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && addQuote()}
              />
              <button
                onClick={addQuote}
                disabled={!newQuote.trim()}
                className="px-6 py-3 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary)]/90 transition-colors disabled:opacity-50 flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </motion.div>

          {/* Quotes List */}
          <div className="space-y-3">
            <AnimatePresence>
              {quotes.map((quote, index) => (
                <motion.div
                  key={quote.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-4 border border-[var(--color-border)] ${
                    !quote.is_active ? 'opacity-50' : ''
                  }`}
                >
                  {editingId === quote.id ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                        autoFocus
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={() => updateQuote(quote.id)}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null);
                            setEditingText('');
                          }}
                          className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start space-x-3">
                      <div className="flex-1">
                        <p className={`text-[var(--color-text)] ${!quote.is_active ? 'line-through' : ''}`}>
                          "{quote.text}"
                        </p>
                        <p className="text-xs text-[var(--color-textSecondary)] mt-1">
                          {new Date(quote.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button
                          onClick={() => toggleQuote(quote.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            quote.is_active
                              ? 'bg-green-500/20 text-green-500 hover:bg-green-500/30'
                              : 'bg-gray-500/20 text-gray-500 hover:bg-gray-500/30'
                          }`}
                        >
                          {quote.is_active ? '✓' : '○'}
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(quote.id);
                            setEditingText(quote.text);
                          }}
                          className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-primary)] transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteQuote(quote.id)}
                          className="p-2 text-[var(--color-textSecondary)] hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            
            {quotes.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <Quote className="w-12 h-12 text-[var(--color-textSecondary)] mx-auto mb-4" />
                <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">No quotes yet</h3>
                <p className="text-[var(--color-textSecondary)]">Add your first motivational quote above!</p>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MotivationalQuotes;
