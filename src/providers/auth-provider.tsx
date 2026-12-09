import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { getWebAppUrl } from '@/lib/links';
import { queryClient } from '@/lib/query-client';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types';

interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  updateProfile: (fullName: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function fallbackProfile(user: User): Profile {
  const metadataName =
    typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '';
  return {
    id: user.id,
    full_name: metadataName.trim() || user.email?.split('@')[0] || 'Pengguna',
    email: user.email ?? null,
  };
}

async function loadProfile(user: User): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!error && data) return data as Profile;

  const profile = fallbackProfile(user);
  const { data: created } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'id' })
    .select()
    .maybeSingle();

  return (created as Profile | null) ?? profile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        setLoading(false);
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setLoading(false);
      if (event === 'SIGNED_OUT') {
        setProfile(null);
        queryClient.clear();
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;
  const visibleProfile = user ? profile : null;

  useEffect(() => {
    if (!user) return;

    let active = true;
    loadProfile(user)
      .then((nextProfile) => {
        if (active) setProfile(nextProfile);
      })
      .catch(() => {
        if (active) setProfile(fallbackProfile(user));
      });

    return () => {
      active = false;
    };
  }, [user]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw error;
  }, []);

  const signUp = useCallback(async ({ fullName, email, password }: SignUpInput) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
        },
        emailRedirectTo: getWebAppUrl(),
      },
    });
    if (error) throw error;
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    queryClient.clear();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (fullName: string) => {
      if (!user) throw new Error('Tidak ada sesi aktif.');
      const name = fullName.trim();
      if (name.length < 2) throw new Error('Nama minimal 2 karakter.');

      const { data, error } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            full_name: name,
            email: user.email ?? null,
          },
          { onConflict: 'id' }
        )
        .select()
        .single();

      if (error) throw error;
      setProfile(data as Profile);
    },
    [user]
  );

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    const nextProfile = await loadProfile(user);
    setProfile(nextProfile);
  }, [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile: visibleProfile,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
      refreshProfile,
    }),
    [
      session,
      user,
      visibleProfile,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
