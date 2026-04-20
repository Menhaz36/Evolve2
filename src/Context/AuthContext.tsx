// context/AuthContext.tsx
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  JSX,
} from "react";
import { createClient, Session, User } from "@supabase/supabase-js";

// ─── Supabase client (singleton) ────────────────────────────────────────────
const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_KEY!
);

// ─── Types ───────────────────────────────────────────────────────────────────
interface AuthContextType {
  user: User | null;           // typed properly, not `any`
  session: Session | null;
  loading: boolean;
  isAuthenticated: boolean;
  sendOtp: (phone: string) => Promise<{ error: string | null }>;
  verifyOtp: (phone: string, token: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

// ─── Context ─────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────
export const AuthProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true); // true on mount to restore session

  // Restore session on app launch + listen for auth changes
  useEffect(() => {
    // Get existing session (e.g. app reopen)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for login/logout events
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
    });

    return () => listener.subscription.unsubscribe(); // cleanup
  }, []);

  // Step 1: Send OTP — phone should be E.164 format e.g. "+919876543210"
  const sendOtp = async (phone: string): Promise<{ error: string | null }> => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone });
    setLoading(false);
    return { error: error?.message ?? null };
  };

  // Step 2: Verify OTP
  const verifyOtp = async (
    phone: string,
    token: string
  ): Promise<{ error: string | null }> => {
    setLoading(true);
    const { data: { session }, error } = await supabase.auth.verifyOtp({
      phone,
      token,
      type: "sms",
    });
    // onAuthStateChange above will automatically update user + session state
    setLoading(false);
    return { error: error?.message ?? null };
  };

  const signOut = async (): Promise<void> => {
    await supabase.auth.signOut();
    // onAuthStateChange fires and clears state automatically
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAuthenticated: !!session,
        sendOtp,
        verifyOtp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
};