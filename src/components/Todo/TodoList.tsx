import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Trash2, Edit3, Calendar, Clock, Target, TrendingUp, CheckSquare } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
  created_at: string;
  updated_at: string;
}

const TodoList: React.FC = () => {
  const { user } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTodo, setNewTodo] = useState({ title: '', description: '', priority: 'medium' as const });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTodo, setEditingTodo] = useState({ title: '', description: '', priority: 'medium' as const });


  // Stats
  const totalTodos = todos.length;
  const completedTodos = todos.filter(todo => todo.completed).length;
  const pendingTodos = totalTodos - completedTodos;
  const completionRate = totalTodos > 0 ? Math.round((completedTodos / totalTodos) * 100) : 0;
  const highPriorityTodos = todos.filter(todo => todo.priority === 'high' && !todo.completed).length;

  // Fetch todos
  const fetchTodos = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTodos(data || []);
    } catch (error: any) {
      console.error('Error fetching todos:', error);
      toast.error('Failed to load todos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, [user]);

  // Add new todo
  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTodo.title.trim()) return;

    try {
      const { data, error } = await supabase
        .from('todos')
        .insert({
          user_id: user.id,
          title: newTodo.title.trim(),
          description: newTodo.description.trim(),
          priority: newTodo.priority,
          completed: false
        })
        .select()
        .single();

      if (error) throw error;

      setTodos([data, ...todos]);
      setNewTodo({ title: '', description: '', priority: 'medium' });
      toast.success('Todo added successfully!');
    } catch (error: any) {
      console.error('Error adding todo:', error);
      toast.error('Failed to add todo');
    }
  };

  // Toggle todo completion
  const toggleTodo = async (id: string) => {
    if (!user) return;

    try {
      const todo = todos.find(t => t.id === id);
      if (!todo) return;

      const { error } = await supabase
        .from('todos')
        .update({ completed: !todo.completed, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      setTodos(todos.map(t => 
        t.id === id ? { ...t, completed: !t.completed, updated_at: new Date().toISOString() } : t
      ));
      
      toast.success(todo.completed ? 'Todo marked as pending' : 'Todo completed! 🎉');
    } catch (error: any) {
      console.error('Error toggling todo:', error);
      toast.error('Failed to update todo');
    }
  };

  // Delete todo
  const deleteTodo = async (id: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setTodos(todos.filter(t => t.id !== id));
      toast.success('Todo deleted');
    } catch (error: any) {
      console.error('Error deleting todo:', error);
      toast.error('Failed to delete todo');
    }
  };

  // Start editing
  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingTodo({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority
    });
  };

  // Save edit
  const saveEdit = async () => {
    if (!user || !editingId || !editingTodo.title.trim()) return;

    try {
      const { error } = await supabase
        .from('todos')
        .update({
          title: editingTodo.title.trim(),
          description: editingTodo.description.trim(),
          priority: editingTodo.priority,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingId);

      if (error) throw error;

      setTodos(todos.map(t => 
        t.id === editingId 
          ? { ...t, title: editingTodo.title.trim(), description: editingTodo.description.trim(), priority: editingTodo.priority, updated_at: new Date().toISOString() }
          : t
      ));

      setEditingId(null);
      setEditingTodo({ title: '', description: '', priority: 'medium' });
      toast.success('Todo updated!');
    } catch (error: any) {
      console.error('Error updating todo:', error);
      toast.error('Failed to update todo');
    }
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setEditingTodo({ title: '', description: '', priority: 'medium' });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      case 'low': return 'text-green-500 bg-green-500/10 border-green-500/20';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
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
          <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">Todo List</h1>
          <p className="text-[var(--color-textSecondary)]">Stay organized and productive</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-4 border border-[var(--color-border)]"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[var(--color-primary)]/20 rounded-lg">
              <Target className="w-5 h-5 text-[var(--color-primary)]" />
            </div>
            <div>
              <p className="text-sm text-[var(--color-textSecondary)]">Total</p>
              <p className="text-2xl font-bold text-[var(--color-text)]">{totalTodos}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-4 border border-[var(--color-border)]"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Check className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-sm text-[var(--color-textSecondary)]">Completed</p>
              <p className="text-2xl font-bold text-[var(--color-text)]">{completedTodos}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-4 border border-[var(--color-border)]"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <Clock className="w-5 h-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-sm text-[var(--color-textSecondary)]">Pending</p>
              <p className="text-2xl font-bold text-[var(--color-text)]">{pendingTodos}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-4 border border-[var(--color-border)]"
        >
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-[var(--color-accent)]/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-[var(--color-accent)]" />
            </div>
            <div>
              <p className="text-sm text-[var(--color-textSecondary)]">Progress</p>
              <p className="text-2xl font-bold text-[var(--color-text)]">{completionRate}%</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Add Todo Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-6 border border-[var(--color-border)]"
      >
        <form onSubmit={addTodo} className="space-y-4">
          <div className="flex space-x-4">
            <input
              type="text"
              value={newTodo.title}
              onChange={(e) => setNewTodo({ ...newTodo, title: e.target.value })}
              placeholder="What needs to be done?"
              className="flex-1 px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] placeholder-[var(--color-inputPlaceholder)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              required
            />
            <select
              value={newTodo.priority}
              onChange={(e) => setNewTodo({ ...newTodo, priority: e.target.value as any })}
              className="px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <button
              type="submit"
              className="px-6 py-3 bg-[var(--color-primary)] text-white rounded-lg hover:bg-[var(--color-primary)]/90 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
          <textarea
            value={newTodo.description}
            onChange={(e) => setNewTodo({ ...newTodo, description: e.target.value })}
            placeholder="Add a description (optional)"
            className="w-full px-4 py-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] placeholder-[var(--color-inputPlaceholder)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent resize-none"
            rows={2}
          />
        </form>
      </motion.div>

      {/* Todo List */}
      <div className="space-y-3">
        <AnimatePresence>
          {todos.map((todo, index) => (
            <motion.div
              key={todo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-[var(--color-surface)]/50 backdrop-blur-lg rounded-xl p-4 border border-[var(--color-border)] ${
                todo.completed ? 'opacity-75' : ''
              }`}
            >
              {editingId === todo.id ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editingTodo.title}
                    onChange={(e) => setEditingTodo({ ...editingTodo, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                    autoFocus
                  />
                  <textarea
                    value={editingTodo.description}
                    onChange={(e) => setEditingTodo({ ...editingTodo, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent resize-none"
                    rows={2}
                  />
                  <div className="flex space-x-2">
                    <select
                      value={editingTodo.priority}
                      onChange={(e) => setEditingTodo({ ...editingTodo, priority: e.target.value as any })}
                      className="px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-inputBg)] text-[var(--color-inputText)] focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                    <button
                      onClick={saveEdit}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      Save
                    </button>
                    <button
                      onClick={cancelEdit}
                      className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start space-x-3">
                  <button
                    onClick={() => toggleTodo(todo.id)}
                    className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                      todo.completed
                        ? 'bg-green-500 border-green-500 text-white'
                        : 'border-[var(--color-border)] hover:border-green-500'
                    }`}
                  >
                    {todo.completed && <Check className="w-3 h-3" />}
                  </button>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-medium text-[var(--color-text)] ${
                      todo.completed ? 'line-through text-[var(--color-textSecondary)]' : ''
                    }`}>
                      {todo.title}
                    </h3>
                    {todo.description && (
                      <p className="text-sm text-[var(--color-textSecondary)] mt-1">
                        {todo.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`px-2 py-1 text-xs rounded-full border ${getPriorityColor(todo.priority)}`}>
                        {todo.priority}
                      </span>
                      {todo.due_date && (
                        <span className="flex items-center space-x-1 text-xs text-[var(--color-textSecondary)]">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(todo.due_date).toLocaleDateString()}</span>
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => startEditing(todo)}
                      className="p-2 text-[var(--color-textSecondary)] hover:text-[var(--color-primary)] transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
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
        
        {todos.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="w-16 h-16 mx-auto mb-4 bg-[var(--color-surface)]/50 rounded-full flex items-center justify-center">
              <CheckSquare className="w-8 h-8 text-[var(--color-textSecondary)]" />
            </div>
            <h3 className="text-lg font-medium text-[var(--color-text)] mb-2">No todos yet</h3>
            <p className="text-[var(--color-textSecondary)]">Add your first todo to get started!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default TodoList;
