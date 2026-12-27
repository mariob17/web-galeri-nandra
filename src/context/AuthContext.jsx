import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseEnabled, supabase } from '../lib/supabase';

const TOKEN_KEY = 'nandra_admin_token_v1';
const AuthContext = createContext(null);

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

function persistToken(token, rememberMe) {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (!token) return;
    if (rememberMe) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage errors
  }
}

function toSupabaseUser(sbUser) {
  if (!sbUser) return null;
  const email = sbUser.email || '';
  return {
    id: sbUser.id,
    email,
    username: email.includes('@') ? email.split('@')[0] : 'Admin',
  };
}

function resolveSupabaseEmail(usernameOrEmail) {
  const clean = String(usernameOrEmail || '').trim();
  if (!clean) return '';
  if (clean.includes('@')) return clean;
  return `${clean}@nandra.local`;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => (isSupabaseEnabled ? '' : readStoredToken()));
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() =>
    isSupabaseEnabled ? true : Boolean(readStoredToken())
  );

  useEffect(() => {
    let cancelled = false;

    if (isSupabaseEnabled && supabase) {
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (cancelled) return;
          const session = data?.session || null;
          setToken(session?.access_token || '');
          setUser(toSupabaseUser(session?.user || null));
          setAuthLoading(false);
        })
        .catch(() => {
          if (!cancelled) {
            setToken('');
            setUser(null);
            setAuthLoading(false);
          }
        });

      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (cancelled) return;
        setToken(session?.access_token || '');
        setUser(toSupabaseUser(session?.user || null));
        setAuthLoading(false);
      });

      return () => {
        cancelled = true;
        listener?.subscription?.unsubscribe();
      };
    }

    if (!token) {
      setUser(null);
      setAuthLoading(false);
      return;
    }

    setAuthLoading(true);
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Invalid session');
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          persistToken('', false);
          setToken('');
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setAuthLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (username, password, rememberMe = false) => {
    if (isSupabaseEnabled && supabase) {
      const email = resolveSupabaseEmail(username);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw new Error('Username/email atau password salah.');
      }

      const mapped = toSupabaseUser(data.user);
      setToken(data.session?.access_token || '');
      setUser(mapped);
      return mapped;
    }

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password, rememberMe }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Login gagal.');
    }

    persistToken(data.token, rememberMe);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    if (isSupabaseEnabled && supabase) {
      await supabase.auth.signOut().catch(() => {});
      setToken('');
      setUser(null);
      return;
    }

    persistToken('', false);
    setToken('');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        authLoading,
        isAuthenticated: Boolean(user && token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
