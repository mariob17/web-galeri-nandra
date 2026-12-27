import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createEphemeralSupabaseClient, isSupabaseEnabled, supabase } from '../lib/supabase';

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
  const safeUser = clean.toLowerCase().replace(/[^a-z0-9._-]/g, '');
  return `${safeUser}@genmushinra.com`;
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
        if (error.message?.toLowerCase().includes('email not confirmed')) {
          throw new Error(
            'Email belum dikonfirmasi di Supabase. Matikan "Confirm email" di Supabase Auth → Providers → Email atau konfirmasi user di menu Users.'
          );
        }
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

  const registerAdmin = useCallback(
    async (username, password) => {
      if (isSupabaseEnabled) {
        const client = createEphemeralSupabaseClient();
        if (!client) {
          throw new Error('Konfigurasi Supabase belum tersedia.');
        }

        const email = resolveSupabaseEmail(username);
        const { data, error } = await client.auth.signUp({
          email,
          password,
        });

        if (error) {
          throw new Error(error.message || 'Pendaftaran gagal.');
        }

        const cleanUsername = email.split('@')[0];
        return {
          id: data.user?.id,
          username: cleanUsername,
          email,
          needsEmailConfirmation: Boolean(data.user && !data.session),
        };
      }

      const response = await fetch('/api/admins', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ username: String(username || '').trim(), password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || 'Pendaftaran gagal.');
      }
      return data;
    },
    [token]
  );

  const listAdmins = useCallback(async () => {
    if (isSupabaseEnabled && supabase) {
      const { data, error } = await supabase
        .from('admins')
        .select('id, username, email, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message || 'Gagal memuat daftar admin.');
      }
      return data || [];
    }

    const response = await fetch('/api/admins', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Gagal memuat daftar admin.');
    }
    return data;
  }, [token]);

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
        registerAdmin,
        listAdmins,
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
