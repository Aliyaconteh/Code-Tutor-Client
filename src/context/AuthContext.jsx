import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  const createFallbackUser = (sessionUser) => ({
    id: sessionUser.id,
    name: sessionUser.user_metadata?.name || sessionUser.user_metadata?.full_name || 'User',
    email: sessionUser.email,
    avatar_url: sessionUser.user_metadata?.avatar_url,
    created_at: sessionUser.created_at,
  });

  const fetchProfile = async (userId, accessToken) => {
    // Try backend API first (uses service role key, bypasses RLS)
    try {
      const response = await api.get('/auth/profile');
      if (response.data.success && response.data.data.user) {
        return response.data.data.user;
      }
    } catch (apiError) {
      console.warn('Backend profile fetch failed, trying direct Supabase:', apiError.message);
    }

    // Fallback to direct Supabase call with maybeSingle
    const { data: profile, error } = await supabase
      .from('users')
      .select('id, name, email, avatar_url, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Supabase profile fetch error:', error.message);
    }

    return profile;
  };

  const fetchUser = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        api.setToken(session.access_token);
        const profile = await fetchProfile(session.user.id, session.access_token);

        if (profile) {
          setUser(profile);
        } else {
          // Profile doesn't exist yet - create fallback from auth metadata
          setUser(createFallbackUser(session.user));
        }
      } else {
        setUser(null);
        api.setToken(null);
      }
    } catch (error) {
      console.error('Fetch user error:', error);
      setUser(null);
      api.setToken(null);
    } finally {
      setLoading(false);
      setInitialized(true);
    }
  }, []);

  useEffect(() => {
    fetchUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session) {
        await new Promise(resolve => setTimeout(resolve, 500));

        api.setToken(session.access_token);
        const profile = await fetchProfile(session.user.id, session.access_token);

        if (profile) {
          setUser(profile);
        } else {
          setUser(createFallbackUser(session.user));
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        api.setToken(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchUser]);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    
    if (data.session) {
      api.setToken(data.session.access_token);
      const profile = await fetchProfile(data.user.id, data.session.access_token);

      if (profile) {
        setUser(profile);
      } else {
        setUser(createFallbackUser(data.user));
      }
    }
    
    return data;
  };

  const register = async (name, email, password) => {
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          name: name,
          full_name: name,
        }
      }
    });
    if (error) throw error;
    return data;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    api.setToken(null);
  };

  const updateProfile = async (updates) => {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', user.id)
      .select('id, name, email, avatar_url, created_at')
      .maybeSingle();
    
    if (error) throw error;
    if (data) setUser(data);
    return data;
  };

  const value = {
    user,
    loading,
    initialized,
    login,
    register,
    logout,
    updateProfile,
    refreshUser: fetchUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}