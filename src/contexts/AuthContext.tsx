import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { dbService, supabase } from '../services/db';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  hasPermission: (module: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Synchronize Auth sessions on startup and when state changes
  useEffect(() => {
    let authListener: any = null;

    const initSession = async () => {
      // 1. Check for real Supabase session if configured
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          try {
            // Find matched profile in public.users table
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('email', session.user.email)
              .single();

            if (profile && profile.status === 'active') {
              const formattedUser: User = {
                id: profile.id,
                email: profile.email,
                name: profile.name,
                role: profile.role as UserRole,
                phone: profile.phone || '',
                status: profile.status as 'active' | 'disabled',
                created_at: profile.created_at || new Date().toISOString()
              };
              setUser(formattedUser);
              localStorage.setItem('rxmed_session', JSON.stringify(formattedUser));
              setLoading(false);
              return;
            }
          } catch (e) {
            console.warn('Failed matching auth session profile, seeking fallback...');
          }
        }
      }

      // 2. Fallback to localStorage session
      const savedSession = localStorage.getItem('rxmed_session');
      if (savedSession) {
        try {
          const parsedSession = JSON.parse(savedSession) as User;
          const admins = await dbService.getAdmins();
          const activeUser = admins.find(a => a.email.toLowerCase() === parsedSession.email.toLowerCase());
          
          if (activeUser && activeUser.status === 'active') {
            setUser(activeUser);
          } else {
            localStorage.removeItem('rxmed_session');
          }
        } catch {
          localStorage.removeItem('rxmed_session');
        }
      }
      setLoading(false);
    };

    initSession();

    // Set up active Auth state listeners if Supabase is alive
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          try {
            const { data: profile } = await supabase
              .from('users')
              .select('*')
              .eq('email', session.user.email)
              .single();

            if (profile && profile.status === 'active') {
              const formattedUser: User = {
                id: profile.id,
                email: profile.email,
                name: profile.name,
                role: profile.role as UserRole,
                phone: profile.phone || '',
                status: profile.status as 'active' | 'disabled',
                created_at: profile.created_at || new Date().toISOString()
              };
              setUser(formattedUser);
              localStorage.setItem('rxmed_session', JSON.stringify(formattedUser));
            }
          } catch (e) {
            console.warn('Auth change profile matching failed');
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          localStorage.removeItem('rxmed_session');
        }
      });
      authListener = subscription;
    }

    return () => {
      if (authListener) {
        authListener.unsubscribe();
      }
    };
  }, []);

  const login = async (email: string, password: string, selectedRole: UserRole): Promise<{ success: boolean; error?: string }> => {
    try {
      setLoading(true);

      // 1. If Supabase is active, try to authenticate via Supabase Auth first
      if (supabase) {
        try {
          const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
            email,
            password
          });

          if (!authErr && authData.user) {
            const { data: profile, error: profileErr } = await supabase
              .from('users')
              .select('*')
              .eq('email', authData.user.email)
              .single();

            if (!profileErr && profile) {
              if (profile.status === 'disabled') {
                await supabase.auth.signOut();
                setLoading(false);
                return { success: false, error: 'Your administrative account is disabled.' };
              }

              if (profile.role !== selectedRole) {
                await supabase.auth.signOut();
                setLoading(false);
                return { success: false, error: `Unauthorized portal role level. Your account is registered as: ${profile.role.replace('_', ' ')}.` };
              }

              const formattedUser: User = {
                id: profile.id,
                email: profile.email,
                name: profile.name,
                role: profile.role as UserRole,
                phone: profile.phone || '',
                status: profile.status as 'active' | 'disabled',
                created_at: profile.created_at || new Date().toISOString()
              };

              setUser(formattedUser);
              localStorage.setItem('rxmed_session', JSON.stringify(formattedUser));
              setLoading(false);
              return { success: true };
            }
          }
        } catch (e) {
          console.warn('Supabase authentication failed, attempting local fallback...', e);
        }
      }

      // 2. Failover to Local database authentication
      const admins = await dbService.getAdmins();
      const matchedUser = admins.find(a => a.email.toLowerCase() === email.toLowerCase());

      if (!matchedUser) {
        setLoading(false);
        return { success: false, error: 'Invalid administrator credentials or role mismatch.' };
      }

      if (matchedUser.status === 'disabled') {
        setLoading(false);
        return { success: false, error: 'Your admin account has been disabled.' };
      }

      if (matchedUser.role !== selectedRole) {
        setLoading(false);
        return { success: false, error: `Account exists but role level is: ${matchedUser.role.replace('_', ' ')}.` };
      }

      let expectedPassword = matchedUser.password;
      if (!expectedPassword) {
        if (matchedUser.email.toLowerCase() === 'akashgoudapatil8@gmail.com') {
          expectedPassword = 'Akash@008';
        } else if (matchedUser.email.toLowerCase() === 'whitecoatkannadiga@gmail.com') {
          expectedPassword = 'Ravi@948';
        } else if (matchedUser.role === 'super_admin') {
          expectedPassword = 'shsshs942';
        } else {
          expectedPassword = 'admin123';
        }
      }
      if (password === expectedPassword) {
        setUser(matchedUser);
        localStorage.setItem('rxmed_session', JSON.stringify(matchedUser));

        // Auto-synchronize and sign in to Supabase Auth to establish the DB token & session
        if (supabase) {
          try {
            // 1. Try to sign in first
            const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
              email,
              password
            });
            
            // 2. If sign-in fails, try to automatically sign up/register
            if (signInErr) {
              console.log('User not in Supabase Auth, attempting auto-register...', signInErr.message);
              const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
                email,
                password,
                options: {
                  data: {
                    name: matchedUser.name,
                    role: matchedUser.role
                  }
                }
              });

              if (!signUpErr && signUpData.user) {
                console.log('Successfully registered admin in Supabase Auth!');
                // Sign in to establish active session after registration
                await supabase.auth.signInWithPassword({ email, password });
              }
            }

            // 3. Automatically upsert their record into the public.users table to ensure is_admin works
            const currentSession = await supabase.auth.getSession();
            if (currentSession.data.session?.user) {
              const uId = currentSession.data.session.user.id;
              await supabase.from('users').upsert({
                id: uId,
                email: email.toLowerCase(),
                name: matchedUser.name,
                role: matchedUser.role,
                phone: matchedUser.phone || '',
                status: 'active'
              });
              console.log('Admin user profile successfully upserted in Supabase users table!');
            }
          } catch (syncErr) {
            console.warn('Failed auto-syncing admin with Supabase Auth:', syncErr);
          }
        }

        setLoading(false);
        return { success: true };
      } else {
        setLoading(false);
        return { success: false, error: 'Incorrect administrative password.' };
      }
    } catch (err: any) {
      setLoading(false);
      return { success: false, error: err.message || 'An error occurred during authentication.' };
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('rxmed_session');
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Supabase signout failed');
      }
    }
  };

  // RBAC permissions mapping
  const hasPermission = (path: string): boolean => {
    if (!user) return false;
    
    // Super admin has absolute access to every module
    if (user.role === 'super_admin') return true;

    // Load current permissions
    let perms = dbService.getDefaultPermissions(user.role);
    try {
      const stored = localStorage.getItem('rxmed_admin_permissions');
      if (stored) {
        const parsed = JSON.parse(stored) as any[];
        const matched = parsed.find(p => p.id === user.id);
        if (matched && matched.permissions) {
          perms = matched.permissions;
        }
      }
    } catch (e) {
      console.warn('Error reading dynamic permissions in hasPermission', e);
    }

    // Support dot-notation (nested module path e.g., 'free_pdfs.view')
    if (path.includes('.')) {
      const [mod, key] = path.split('.');
      return !!(perms as any)[mod]?.[key];
    }

    // Support shortcut tokens for backward compatibility and sidebar mapping
    if (path === 'dashboard') {
      return !!perms.dashboard?.view_dashboard;
    }
    if (path === 'plans') {
      return !!perms.counselling_plans?.view;
    }
    if (path === 'products') {
      return !!(perms.free_pdfs?.view || perms.paid_pdfs?.view || perms.pdf_bundles?.view);
    }
    if (path === 'bookings') {
      return !!perms.booking_requests?.view;
    }
    if (path === 'contacts') {
      return !!perms.message_enquiries?.view;
    }
    if (path === 'users') {
      return !!perms.admin_management?.view_admins;
    }
    if (path === 'settings') {
      return !!perms.website_settings?.view;
    }
    if (path === 'youtube') {
      return !!perms.youtube_management?.view_videos;
    }
    if (path === 'advanced') {
      return !!perms.advanced_settings?.view;
    }
    if (path === 'analytics') {
      return !!perms.analytics?.view_dashboard;
    }
    if (path === 'storage') {
      return !!perms.storage?.view_files;
    }

    return false;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
