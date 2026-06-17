import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabase, KidProfile, ParentProfile } from '../lib/supabase';

type AuthContextType = {
    session: Session | null;
    user: User | null;
    kidProfile: KidProfile | null;
    parentProfile: ParentProfile | null;
    role: string | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<{ error: string | null }>;
    signUpAsKid: (email: string, password: string, username: string, avatar: string) => Promise<{ error: string | null }>;
    signUpAsParent: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
    signOut: () => Promise<void>;
    refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<Session | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [kidProfile, setKidProfile] = useState<KidProfile | null>(null);
    const [parentProfile, setParentProfile] = useState<ParentProfile | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    async function fetchProfile(uid: string) {
        const { data: kid } = await supabase.from('kids_profiles').select('*').eq('id', uid).maybeSingle();
        if (kid) {
            setKidProfile(kid);
            setRole('child');
            return;
        }
        const { data: parent } = await supabase.from('parents_profiles').select('*').eq('id', uid).maybeSingle();
        if (parent) {
            setParentProfile(parent);
            setRole('parent');
            return;
        }
        setKidProfile(null);
        setParentProfile(null);
        setRole(null);
    }

    async function refreshProfile() {
        if (user) await fetchProfile(user.id);
    }

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) fetchProfile(session.user.id).finally(() => setLoading(false));
            else setLoading(false);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            if (session?.user) {
                (async () => {
                    await fetchProfile(session.user.id);
                })();
            } else {
                setKidProfile(null);
                setParentProfile(null);
                setRole(null);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    async function signIn(email: string, password: string) {
        if (!email.trim()) return { error: 'Введите email' };
        if (!password.trim()) return { error: 'Введите пароль' };
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
            if (error.message.includes('Invalid login credentials')) return { error: 'Неправильный email или пароль' };
            return { error: error.message };
        }
        return { error: null };
    }

    async function signUpAsKid(email: string, password: string, username: string, avatar: string) {
        if (!email.trim()) return { error: 'Введите email' };
        if (!password.trim()) return { error: 'Введите пароль' };
        if (password.length < 6) return { error: 'Пароль должен быть не менее 6 символов' };
        if (!username.trim()) return { error: 'Введите имя' };

        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) {
            if (error.message.includes('already registered')) return { error: 'Этот email уже зарегистрирован' };
            return { error: error.message };
        }
        if (data.user) {
            await supabase.from('kids_profiles').insert({ id: data.user.id, username, avatar, role: 'child', stars: 0 });
            await supabase.from('wallets').insert({ kid_id: data.user.id, balance: 50, total_earned: 50 });
        }
        return { error: null };
    }

    async function signUpAsParent(email: string, password: string, name: string) {
        if (!email.trim()) return { error: 'Введите email' };
        if (!password.trim()) return { error: 'Введите пароль' };
        if (password.length < 6) return { error: 'Пароль должен быть не менее 6 символов' };
        if (!name.trim()) return { error: 'Введите имя' };

        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) {
            if (error.message.includes('already registered')) return { error: 'Этот email уже зарегистрирован' };
            return { error: error.message };
        }
        if (data.user) {
            await supabase.from('parents_profiles').insert({ id: data.user.id, name, email });
        }
        return { error: null };
    }

    async function signOut() {
        await supabase.auth.signOut();
    }

    return (
        <AuthContext.Provider value={{
            session, user, kidProfile, parentProfile, role, loading,
            signIn, signUpAsKid, signUpAsParent, signOut, refreshProfile
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
