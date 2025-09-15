import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    console.log('Starting signin process...', { email });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    console.log('Signin response:', { data, error });
    
    if (error) {
      console.error('Signin error:', error);
      
      // Provide more specific error messages based on error codes and messages
      if (error.message.includes('Invalid login credentials')) {
        // This is the generic error for both "user not found" and "wrong password"
        // We'll let the AuthForm handle this with a more generic message
        throw new Error('Invalid email or password. Please check your credentials and try again.');
      } else if (error.message.includes('Email not confirmed')) {
        throw new Error('Please check your email and click the confirmation link before signing in.');
      } else if (error.message.includes('Too many requests')) {
        throw new Error('Too many login attempts. Please wait a moment before trying again.');
      } else if (error.message.includes('User not found')) {
        throw new Error('No account found with this email address. Please sign up first.');
      } else if (error.message.includes('Invalid email')) {
        throw new Error('Please enter a valid email address.');
      } else if (error.message.includes('Password should be at least')) {
        throw new Error('Password is too short. Please enter a longer password.');
      } else {
        throw new Error(error.message || 'Sign in failed. Please try again.');
      }
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    console.log('Starting signup process...', { email, fullName });
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });
    
    console.log('Signup response:', { data, error });
    
    if (error) {
      console.error('Signup error:', error);
      
      // Provide more specific error messages for signup
      if (error.message.includes('User already registered')) {
        throw new Error('An account with this email already exists. Please sign in instead.');
      } else if (error.message.includes('Password should be at least')) {
        throw new Error('Password must be at least 6 characters long.');
      } else if (error.message.includes('Invalid email')) {
        throw new Error('Please enter a valid email address.');
      } else if (error.message.includes('Signup is disabled')) {
        throw new Error('Account creation is currently disabled. Please contact support.');
      } else if (error.message.includes('Email rate limit exceeded')) {
        throw new Error('Too many signup attempts. Please wait a moment before trying again.');
      } else {
        throw new Error(error.message || 'Account creation failed. Please try again.');
      }
    }
    
    // Always create profile manually (since trigger is disabled)
    if (data.user) {
      console.log('User created, now creating profile...');
      console.log('User ID:', data.user.id);
      console.log('Full name:', fullName);
      
      const { data: newProfile, error: createError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          full_name: fullName,
          avatar_url: null,
          theme: 'dark'
        })
        .select()
        .single();
      
      console.log('Profile creation result:', { newProfile, createError });
      
      if (createError) {
        console.error('Failed to create profile:', createError);
      } else {
        console.log('✅ Profile created successfully!');
      }
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}