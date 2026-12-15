
// import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
// import { Session, User } from '@supabase/supabase-js';
// import { supabase } from '@/integrations/supabase/client';
// import { lovable } from '@/integrations/lovable';

// // Supabase Auth needs an email-shaped identifier. Customers only ever see/enter
// // a mobile number — we map it to a fixed pseudo-email internally so Supabase
// // Auth still handles password hashing/storage securely, without any OTP/SMS
// // step. This uses a subdomain of the real store domain (Supabase's email
// // validator rejects made-up TLDs like ".internal") — never shown to the user,
// // never used for real email delivery, no mailbox needs to exist there.
// export const PHONE_EMAIL_DOMAIN = 'phone.ankshaastra.in';
// export const normalizePhone = (phone: string) => phone.replace(/\D/g, '').slice(-10);
// export const phoneToPseudoEmail = (phone: string) => `${normalizePhone(phone)}@${PHONE_EMAIL_DOMAIN}`;

// interface AuthContextType {
//   session: Session | null;
//   user: User | null;
//   isLoading: boolean;
//   isAdmin: boolean;
//   signUp: (email: string, password: string) => Promise<{ error: Error | null; data: any }>;
//   signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
//   signUpWithPhone: (phone: string, password: string) => Promise<{ error: Error | null; data: any }>;
//   signInWithPhone: (phone: string, password: string) => Promise<{ error: Error | null }>;
//   signInWithGoogle: () => Promise<{ error?: Error | null }>;
//   signOut: () => Promise<void>;
//   resetPassword: (email: string) => Promise<{ error: Error | null }>;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   const [session, setSession] = useState<Session | null>(null);
//   const [user, setUser] = useState<User | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isAdmin, setIsAdmin] = useState(false);

//   const checkAdminRole = async (userId: string) => {
//     const { data } = await supabase
//       .from('user_roles')
//       .select('role')
//       .eq('user_id', userId)
//       .eq('role', 'admin')
//       .maybeSingle();
//     setIsAdmin(!!data);
//   };

//   useEffect(() => {
//     const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
//       setSession(session);
//       setUser(session?.user ?? null);
//       if (session?.user) {
//         setTimeout(() => checkAdminRole(session.user.id), 0);
//       } else {
//         setIsAdmin(false);
//       }
//       setIsLoading(false);
//     });

//     supabase.auth.getSession().then(({ data: { session } }) => {
//       setSession(session);
//       setUser(session?.user ?? null);
//       if (session?.user) {
//         checkAdminRole(session.user.id);
//       }
//       setIsLoading(false);
//     });

//     return () => subscription.unsubscribe();
//   }, []);

//   const signUp = async (email: string, password: string) => {
//     const { data, error } = await supabase.auth.signUp({
//       email,
//       password,
//       options: { emailRedirectTo: window.location.origin },
//     });
//     return { error: error as Error | null, data };
//   };

//   const signIn = async (email: string, password: string) => {
//     const { error } = await supabase.auth.signInWithPassword({ email, password });
//     return { error: error as Error | null };
//   };

//   // Mobile number + password signup/login — no OTP. Supabase Auth still owns
//   // password hashing; we never touch or store the raw password ourselves.
//   const signUpWithPhone = async (phone: string, password: string) => {
//     const { data, error } = await supabase.auth.signUp({
//       email: phoneToPseudoEmail(phone),
//       password,
//       options: { data: { phone: normalizePhone(phone) } },
//     });
//     return { error: error as Error | null, data };
//   };

//   const signInWithPhone = async (phone: string, password: string) => {
//     const { error } = await supabase.auth.signInWithPassword({
//       email: phoneToPseudoEmail(phone),
//       password,
//     });
//     return { error: error as Error | null };
//   };

//   const signOut = async () => {
//     await supabase.auth.signOut();
//   };

//   const signInWithGoogle = async () => {
//     const result = await lovable.auth.signInWithOAuth('google', {
//       redirect_uri: window.location.origin,
//       extraParams: { prompt: 'select_account' },
//     });
//     return { error: (result as { error?: Error }).error ?? null };
//   };

//   const resetPassword = async (email: string) => {
//     const { error } = await supabase.auth.resetPasswordForEmail(email, {
//       redirectTo: `${window.location.origin}/reset-password`,
//     });
//     return { error: error as Error | null };
//   };

//   return (
//     <AuthContext.Provider value={{ session, user, isLoading, isAdmin, signUp, signIn, signUpWithPhone, signInWithPhone, signInWithGoogle, signOut, resetPassword }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error('useAuth must be used within an AuthProvider');
//   return context;
// };


// import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
// import { Session, User } from '@supabase/supabase-js';
// import { supabase } from '@/integrations/supabase/client';
// 
// interface AuthContextType {
//   session: Session | null;
//   user: User | null;
//   isLoading: boolean;
//   isAdmin: boolean;
//   signUp: (email: string, password: string) => Promise<{ error: Error | null; data: any }>;
//   signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
//   signInWithGoogle: () => Promise<{ error?: Error | null }>;
//   signOut: () => Promise<void>;
//   resetPassword: (email: string) => Promise<{ error: Error | null }>;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
//   const [session, setSession] = useState<Session | null>(null);
//   const [user, setUser] = useState<User | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isAdmin, setIsAdmin] = useState(false);

//   const checkAdminRole = async (userId: string) => {
//     const { data } = await supabase
//       .from('user_roles')
//       .select('role')
//       .eq('user_id', userId)
//       .eq('role', 'admin')
//       .maybeSingle();
//     setIsAdmin(!!data);
//   };

//   useEffect(() => {
//     const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
//       setSession(session);
//       setUser(session?.user ?? null);
//       if (session?.user) {
//         setTimeout(() => checkAdminRole(session.user.id), 0);
//       } else {
//         setIsAdmin(false);
//       }
//       setIsLoading(false);
//     });

//     supabase.auth.getSession().then(({ data: { session } }) => {
//       setSession(session);
//       setUser(session?.user ?? null);
//       if (session?.user) {
//         checkAdminRole(session.user.id);
//       }
//       setIsLoading(false);
//     });

//     return () => subscription.unsubscribe();
//   }, []);

//   const signUp = async (email: string, password: string) => {
//     const { data, error } = await supabase.auth.signUp({
//       email,
//       password,
//       options: { emailRedirectTo: window.location.origin },
//     });
//     return { error: error as Error | null, data };
//   };

//   const signIn = async (email: string, password: string) => {
//     const { error } = await supabase.auth.signInWithPassword({ email, password });
//     return { error: error as Error | null };
//   };

//   const signOut = async () => {
//     await supabase.auth.signOut();
//   };

//   const signInWithGoogle = async () => {
//     const result = await lovable.auth.signInWithOAuth('google', {
//       redirect_uri: window.location.origin,
//       extraParams: { prompt: 'select_account' },
//     });
//     return { error: (result as { error?: Error }).error ?? null };
//   };

//   const resetPassword = async (email: string) => {
//     const { error } = await supabase.auth.resetPasswordForEmail(email, {
//       redirectTo: `${window.location.origin}/reset-password`,
//     });
//     return { error: error as Error | null };
//   };

//   return (
//     <AuthContext.Provider value={{ session, user, isLoading, isAdmin, signUp, signIn, signInWithGoogle, signOut, resetPassword }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) throw new Error('useAuth must be used within an AuthProvider');
//   return context;
// };


import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

// Supabase Auth needs an email-shaped identifier. Customers only ever see/enter
// a mobile number — we map it to a fixed pseudo-email internally so Supabase
// Auth still handles password hashing/storage securely, without any OTP/SMS
// step. This uses a subdomain of the real store domain (Supabase's email
// validator rejects made-up TLDs like ".internal") — never shown to the user,
// never used for real email delivery, no mailbox needs to exist there.
export const PHONE_EMAIL_DOMAIN = 'phone.ankshaastra.in';
export const normalizePhone = (phone: string) => phone.replace(/\D/g, '').slice(-10);
export const phoneToPseudoEmail = (phone: string) => `${normalizePhone(phone)}@${PHONE_EMAIL_DOMAIN}`;

interface AuthContextType {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAdmin: boolean;
  signUp: (email: string, password: string) => Promise<{ error: Error | null; data: any }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithPhone: (phone: string, password: string) => Promise<{ error: Error | null; data: any }>;
  signInWithPhone: (phone: string, password: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error?: Error | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminRole = async (userId: string) => {
    const { data } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle();
    setIsAdmin(!!data);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        setTimeout(() => checkAdminRole(session.user.id), 0);
      } else {
        setIsAdmin(false);
      }
      setIsLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        checkAdminRole(session.user.id);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signUp = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    return { error: error as Error | null, data };
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error as Error | null };
  };

  // Mobile number + password signup/login — no OTP. Supabase Auth still owns
  // password hashing; we never touch or store the raw password ourselves.
  const signUpWithPhone = async (phone: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: phoneToPseudoEmail(phone),
      password,
      options: { data: { phone: normalizePhone(phone) } },
    });
    return { error: error as Error | null, data };
  };

  const signInWithPhone = async (phone: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: phoneToPseudoEmail(phone),
      password,
    });
    return { error: error as Error | null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const signInWithGoogle = async () => {
    // Requires the Google provider to be enabled in Supabase (Authentication -> Providers -> Google).
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin, queryParams: { prompt: 'select_account' } },
    });
    return { error: error as Error | null };
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error as Error | null };
  };

  return (
    <AuthContext.Provider value={{ session, user, isLoading, isAdmin, signUp, signIn, signUpWithPhone, signInWithPhone, signInWithGoogle, signOut, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
