import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { Star, LogOut, Sparkles, Gift } from 'lucide-react';

type Page = 'home' | 'wallet' | 'topics' | 'dreams' | 'games';

type HomePageProps = {
    onNavigate: (page: Page) => void;
};

const GREETINGS = [
    (name: string) => `Привет, ${name}! Я Фокси, твой друг и помощник! Давай играть вместе!`,
    (name: string) => `О, ${name}! Как я рад тебя видеть! У меня есть для тебя много интересного!`,
    (name: string) => `${name}! Ты пришёл! Я ждал тебя. Пора новых приключений!`,
    (name: string) => `Привет-привет, ${name}! Готов узнать что-то новенькое сегодня?`,
];

const sections = [
    {
        id: 'topics' as Page,
        title: 'Игры',
        icon: '📚',
        description: 'Выбери тему и играй',
        gradient: 'from-blue-400 to-cyan-500',
        border: 'border-blue-300',
    },
    {
        id: 'wallet' as Page,
        title: 'Мой Кошелёк',
        icon: '💰',
        description: 'Смотри свои монеты',
        gradient: 'from-yellow-400 to-orange-400',
        border: 'border-yellow-300',
    },
    {
        id: 'dreams' as Page,
        title: 'Копилка мечты',
        icon: '🌠',
        description: 'Копи на что-то классное',
        gradient: 'from-pink-400 to-rose-500',
        border: 'border-pink-300',
    },
];

export default function HomePage({ onNavigate }: HomePageProps) {
    const { kidProfile, signOut } = useAuth();
    const [coins, setCoins] = useState(0);
    const [greeting] = useState(() => {
        const fn = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
        return fn(kidProfile?.username || 'Друг');
    });

    useEffect(() => {
        if (!kidProfile) return;
        supabase
            .from('wallets')
            .select('balance')
            .eq('kid_id', kidProfile.id)
            .maybeSingle()
            .then(({ data }) => {
                if (data) setCoins(data.balance);
            });
    }, [kidProfile]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-300 via-blue-200 to-cyan-300 p-4">
            {['⭐', '🌟', '💫', '✨'].map((s, i) => (
                <div
                    key={i}
                    className="fixed text-xl opacity-40 pointer-events-none select-none"
                    style={{
                        left: `${5 + i * 25}%`,
                        top: `${3 + i * 5}%`,
                        animation: `float ${2 + i * 0.5}s ease-in-out infinite`,
                        animationDelay: `${i * 0.4}s`,
                    }}
                >
                    {s}
                </div>
            ))}

            <header className="relative z-10 flex items-center justify-between mb-6 pt-2">
                <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-white shadow-lg flex items-center justify-center text-3xl border-4 border-yellow-300">
                        {kidProfile?.avatar || '🦊'}
                    </div>
                    <div>
                        <p className="text-xs font-bold text-blue-700 uppercase tracking-wide">Привет!</p>
                        <h2 className="text-xl font-black text-gray-800">{kidProfile?.username || 'Друг'}</h2>
                        <div className="flex items-center gap-1 mt-0.5">
                            {Array.from({ length: Math.min(kidProfile?.level || 1, 5) }).map((_, i) => (
                                <Star key={i} size={12} className="text-yellow-500 fill-yellow-400" />
                            ))}
                            <span className="text-xs font-bold text-gray-500 ml-1">Уровень {kidProfile?.level || 1}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="bg-white rounded-2xl px-3 py-2 shadow-md flex items-center gap-2 border-2 border-yellow-200">
                        <span className="text-xl">🪙</span>
                        <span className="font-black text-gray-800 text-lg">{coins}</span>
                    </div>
                    <button
                        onClick={signOut}
                        className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors border-2 border-gray-100"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            </header>

            <div className="relative z-10">
                <CharacterAvatar message={greeting} mood="cheerful" />
            </div>

            <div className="relative z-10 bg-white rounded-2xl shadow-md px-4 py-3 mb-5 flex items-center gap-3 border-2 border-yellow-100">
                <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                    <Sparkles size={20} className="text-yellow-500" />
                </div>
                <div>
                    <p className="text-xs text-gray-500 font-semibold">Всего звёзд</p>
                    <p className="text-lg font-black text-gray-800">{kidProfile?.stars || 0} ⭐</p>
                </div>
                <div className="ml-auto">
                    <Gift size={20} className="text-pink-400" />
                </div>
            </div>

            <div className="relative z-10 space-y-4">
                <h3 className="text-lg font-black text-gray-700 mb-2">Выбери раздел</h3>
                {sections.map((sec) => (
                    <button
                        key={sec.id}
                        onClick={() => onNavigate(sec.id)}
                        className={`w-full bg-white rounded-3xl shadow-lg p-5 flex items-center gap-4 border-2 ${sec.border} transition-all duration-200 active:scale-95 hover:shadow-xl text-left`}
                    >
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${sec.gradient} flex items-center justify-center text-3xl shadow-md flex-shrink-0`}>
                            {sec.icon}
                        </div>
                        <div>
                            <h4 className="text-lg font-black text-gray-800">{sec.title}</h4>
                            <p className="text-sm text-gray-500 font-medium">{sec.description}</p>
                        </div>
                        <div className="ml-auto text-gray-300 text-2xl font-black">›</div>
                    </button>
                ))}
            </div>
        </div>
    );
}
