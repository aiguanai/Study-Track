import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

const DatabaseTest: React.FC = () => {
  const [testResults, setTestResults] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const runDatabaseTests = async () => {
    setIsLoading(true);
    const results: any = {};

    try {
      // Test 1: Check if user is authenticated
      results.userAuth = {
        status: user ? 'Authenticated' : 'Not authenticated',
        userId: user?.id || 'N/A'
      };

      if (user) {
        // Test 2: Fetch all sessions
        const { data: sessions, error: sessionsError } = await supabase
          .from('study_sessions')
          .select('*')
          .eq('user_id', user.id);

        results.fetchSessions = {
          status: sessionsError ? 'Error' : 'Success',
          error: sessionsError?.message,
          count: sessions?.length || 0,
          sessions: sessions?.map(s => ({
            id: s.id,
            session_type: s.session_type,
            duration: s.duration,
            start_time: s.start_time
          })) || []
        };

        // Test 3: Try to insert a test manual session
        const testSession = {
          user_id: user.id,
          subject_id: null, // We'll use null for testing
          start_time: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
          end_time: new Date().toISOString(), // now
          duration: 3600, // 1 hour in seconds
          notes: 'Test manual session',
          session_type: 'manual',
          is_active: false
        };

        const { data: insertData, error: insertError } = await supabase
          .from('study_sessions')
          .insert(testSession)
          .select();

        results.insertTest = {
          status: insertError ? 'Error' : 'Success',
          error: insertError?.message,
          data: insertData
        };

        // Test 4: Fetch sessions again to see if the insert worked
        const { data: sessionsAfter, error: sessionsAfterError } = await supabase
          .from('study_sessions')
          .select('*')
          .eq('user_id', user.id);

        results.fetchAfterInsert = {
          status: sessionsAfterError ? 'Error' : 'Success',
          error: sessionsAfterError?.message,
          count: sessionsAfter?.length || 0,
          manualSessions: sessionsAfter?.filter(s => s.session_type === 'manual').length || 0
        };
      }
    } catch (error) {
      results.generalError = error;
    }

    setTestResults(results);
    setIsLoading(false);
  };

  useEffect(() => {
    if (user) {
      runDatabaseTests();
    }
  }, [user]);

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Database Connection Test</h2>
      
      <button
        onClick={runDatabaseTests}
        disabled={isLoading}
        className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
      >
        {isLoading ? 'Running Tests...' : 'Run Database Tests'}
      </button>

      <div className="space-y-4">
        {Object.entries(testResults).map(([key, value]: [string, any]) => (
          <div key={key} className="border rounded p-4">
            <h3 className="font-semibold text-lg capitalize">{key.replace(/([A-Z])/g, ' $1')}</h3>
            <pre className="bg-gray-100 p-2 rounded mt-2 text-sm overflow-auto">
              {JSON.stringify(value, null, 2)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DatabaseTest;
