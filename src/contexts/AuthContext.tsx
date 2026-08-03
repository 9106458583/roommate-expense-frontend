import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import * as auth from '@/services/auth';

export interface Profile {
  id: string;
  username?: string;
  email?: string;
  avatar_url?: string;
  role?: string;
  permissions?: Record<string, boolean>;
  created_at?: string;
}
interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  loading: boolean;
  can: (permission: string) => boolean;
  signIn: (username: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (username: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  resetPassword: (username: string, newPassword: string) => Promise<{ error: Error | null; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setProfile(null);
      setUser(null);
      return;
    }

    const profileData = await auth.getProfile(token);
    setProfile(profileData);
  };

  useEffect(() => {
    (async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      const session = await auth.getSession(token);
      if (session?.user) {
        setUser(session.user);
        const profileData = await auth.getProfile(token);
        setProfile(profileData);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    })();
  }, []);

  const signInWithUsername = async (username: string, password: string) => {
    try {
      const resp = await auth.signIn(username, password);
      if (resp.token) {
        localStorage.setItem('auth_token', resp.token);
        setUser(resp.user ?? null);
        const profileData = await auth.getProfile(resp.token);
        setProfile(profileData);
        return { error: null };
      }
      return { error: new Error(resp.message || 'Sign in failed') };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUpWithUsername = async (username: string, password: string) => {
    try {
      const resp = await auth.signUp(username, password);
      if (resp.token) {
        localStorage.setItem('auth_token', resp.token);
        setUser(resp.user ?? null);
        const profileData = await auth.getProfile(resp.token);
        setProfile(profileData);
        return { error: null };
      }
      return { error: new Error(resp.message || 'Sign up failed') };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    const token = localStorage.getItem('auth_token');
    await auth.signOut(token ?? undefined);
    localStorage.removeItem('auth_token');
    setUser(null);
    setProfile(null);
  };

  const resetPasswordRequest = async (username: string, newPassword: string) => {
    try {
      const resp = await auth.resetPassword(username, newPassword);
      return { error: null, message: resp.message };
    } catch (error) {
      return { error: error as Error };
    }
  };

  // Helper: check if the current user has a named permission.
  // Admins always return true. Other users check their permissions map.
  const can = (permission: string): boolean => {
    if (!profile) return false;
    if (profile.role === 'admin') return true;
    return profile.permissions?.[permission] === true;
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, can, signIn: signInWithUsername, signUp: signUpWithUsername, signOut, refreshProfile, resetPassword: resetPasswordRequest }}>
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