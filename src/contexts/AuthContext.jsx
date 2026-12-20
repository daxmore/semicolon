import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabaseClient';
import { axiosClient } from '../lib/axiosClient';

const AuthContext = createContext(null);

const PROFILE_CACHE_KEY = 'semicolon_cached_profile';

function readCachedProfile(userId) {
  try {
    const raw = localStorage.getItem(PROFILE_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id === userId) return parsed;
    return null;
  } catch {
    return null;
  }
}

function writeCachedProfile(profile) {
  try {
    if (!profile) {
      localStorage.removeItem(PROFILE_CACHE_KEY);
      return;
    }
    // Never cache sensitive columns
    const { security_answer: _sa, security_question: _sq, ...safeProfile } = profile;
    localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(safeProfile));
  } catch {
    // ignore storage errors
  }
}

/**
 * AuthProvider wraps the app and provides:
 * - user: current Supabase auth user
 * - profile: app profile from public.profiles (never contains password/security answers)
 * - loading: whether the initial session check is in progress
 * - profileError: transient error message if profile fetch failed (distinct from banned status)
 * - signIn / signUp / signOut helpers
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [bannedNotice, setBannedNotice] = useState(
    () => sessionStorage.getItem('banned_notice') || ''
  );
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const clearBannedNotice = useCallback(() => {
    sessionStorage.removeItem('banned_notice');
    setBannedNotice('');
  }, []);

  // Purge in-memory and local auth tokens (used on confirmed ban or explicit logout cleanup)
  const purgeSession = useCallback(async (noticeMsg) => {
    try {
      if (noticeMsg) {
        sessionStorage.setItem('banned_notice', noticeMsg);
        if (mountedRef.current) setBannedNotice(noticeMsg);
      }
      if (mountedRef.current) {
        setUser(null);
        setProfile(null);
        setProfileError('');
      }
      writeCachedProfile(null);
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});

      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('sb-') || key.includes('auth-token') || key.includes('supabase')) {
          localStorage.removeItem(key);
        }
      });
      Object.keys(sessionStorage).forEach((key) => {
        if (
          key !== 'banned_notice' &&
          (key.startsWith('sb-') || key.includes('auth-token') || key.includes('supabase'))
        ) {
          sessionStorage.removeItem(key);
        }
      });
    } catch (e) {
      console.error('Error purging session:', e);
    }
  }, []);

  // Fetch public profile for an auth user.
  // Returns { status: 'ok' | 'banned' | 'missing' | 'error', profile }
  const fetchProfile = useCallback(
    async (authUser, accessTokenOverride) => {
      if (!authUser) {
        if (mountedRef.current) {
          setUser(null);
          setProfile(null);
          setProfileError('');
        }
        writeCachedProfile(null);
        return { status: 'missing', profile: null };
      }

      try {
        const headers = { Accept: 'application/vnd.pgrst.object+json' };
        if (accessTokenOverride) {
          headers.Authorization = `Bearer ${accessTokenOverride}`;
        }

        const { data } = await axiosClient.get(
          `/rest/v1/profiles?id=eq.${authUser.id}&select=id,username,email,avatar_url,role,is_pro,is_banned,xp_total,xp_weekly,level,daily_streak,created_at`,
          { headers }
        );

        if (data?.is_banned) {
          console.warn('User account is banned. Purging session.');
          await purgeSession(
            'Your account has been suspended by an administrator. Access is revoked.'
          );
          return { status: 'banned', profile: null };
        }

        if (mountedRef.current) {
          setProfile(data);
          setProfileError('');
        }
        writeCachedProfile(data);
        return { status: 'ok', profile: data };
      } catch (err) {
        const statusCode = err.response?.status;
        if (statusCode === 406 || statusCode === 404) {
          // Profile row missing (e.g., new signup trigger still running)
          console.warn('Profile row not found yet for user:', authUser.id);
          if (mountedRef.current) setProfileError('');
          return { status: 'missing', profile: null };
        }

        // Transient network / server / offline error — do NOT tell user they are banned!
        console.error('Failed to fetch profile:', err);
        const cached = readCachedProfile(authUser.id);
        if (mountedRef.current) {
          if (cached && !cached.is_banned) {
            setProfile(cached);
          }
          setProfileError('Unable to reach server. Some profile data may be cached offline.');
        }
        return { status: 'error', profile: cached };
      }
    },
    [purgeSession]
  );

  useEffect(() => {
    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const result = await fetchProfile(session.user, session.access_token);
          if (result.status !== 'banned' && mountedRef.current) {
            setUser(session.user);
          }
        } else if (mountedRef.current) {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('Error initializing session:', err);
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    };

    initSession();

    // Defer async profile fetches outside the Supabase auth lock to prevent deadlocks
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const currentUser = session?.user ?? null;

      if (event === 'SIGNED_OUT') {
        if (mountedRef.current) {
          setUser(null);
          setProfile(null);
          setProfileError('');
        }
        writeCachedProfile(null);
        return;
      }

      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        if (currentUser) {
          if (mountedRef.current) setUser(currentUser);
          const token = session?.access_token;
          setTimeout(() => {
            fetchProfile(currentUser, token);
          }, 0);
        }
        return;
      }

      if (event === 'INITIAL_SESSION' && currentUser && mountedRef.current) {
        setUser(currentUser);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  // Realtime subscription to profile updates (instant ban / role / pro updates)
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`profile-sync-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${user.id}`,
        },
        async (payload) => {
          if (payload.new?.is_banned) {
            await purgeSession(
              'Your account has been suspended by an administrator. Access is revoked.'
            );
          } else if (payload.new) {
            const { security_answer: _sa, security_question: _sq, ...safeNew } = payload.new;
            setProfile(safeNew);
            writeCachedProfile(safeNew);
          }
        }
      )
      .subscribe();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && user?.id) {
        fetchProfile(user);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      supabase.removeChannel(channel);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [user, fetchProfile, purgeSession]);

  const signIn = async (email, password) => {
    clearBannedNotice();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;

    if (data?.user) {
      const result = await fetchProfile(data.user, data.session?.access_token);
      if (result.status === 'banned') {
        throw new Error(
          'Your account has been suspended by an administrator. Please contact support.'
        );
      }
      setUser(data.user);
    }

    return data;
  };

  const signUp = async (email, password, username) => {
    clearBannedNotice();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    clearBannedNotice();
    writeCachedProfile(null);
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    user,
    profile,
    loading,
    profileError,
    bannedNotice,
    clearBannedNotice,
    signIn,
    signUp,
    signOut,
    refreshProfile: async () => {
      const res = await fetchProfile(user);
      return res.profile;
    },
    isAdmin: profile?.role === 'admin',
    isPro: profile?.is_pro === true,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
