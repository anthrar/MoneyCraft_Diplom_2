import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import CharacterAvatar from '../components/CharacterAvatar';
import MemoryGame from '../games/MemoryGame';
import MathGame from '../games/MathGame';
import { default as PocketMoney } from '../subapps/pocket-money/App.tsx';
import { default as Invest } from '../subapps/invest-game/App.tsx';
import { default as NeedWant } from '../subapps/need-want/App.tsx';
import { supabase } from '../lib/supabase.ts';
import { useAuth } from '../context/AuthContext.tsx';

type GamesPageProps = { onBack: () => void };

type GameView = 'list' | 'memory' | 'math' | 'pocket' | 'invest' | 'need-want';

const GAMES = [
    {
        id: 'pocket' as GameView,
        title: 'Месяц с карманными деньгами',
        description: '',
        icon: '💵',
        reward: '5-15 🪙',
        gradient: 'from-blue-400 to-cyan-500',
        border: 'border-blue-200',
    },
    {
        id: 'invest' as GameView,
        title: 'Инвестиции',
        description: '',
        icon: '📈',
        reward: '5-15 🪙',
        gradient: 'from-blue-400 to-cyan-500',
        border: 'border-blue-200',
    },
    {
        id: 'need-want' as GameView,
        title: 'Хочу или Надо',
        description: '',
        icon: '👍',
        reward: '5-15 🪙',
        gradient: 'from-blue-400 to-cyan-500',
        border: 'border-blue-200',
    },
    {
        id: 'memory' as GameView,
        title: 'Мемори',
        description: 'Найди все пары карточек!',
        icon: '🃏',
        reward: '5-15 🪙',
        gradient: 'from-blue-400 to-cyan-500',
        border: 'border-blue-200',
    },
    {
        id: 'math' as GameView,
        title: 'Математика',
        description: 'Реши примеры быстро!',
        icon: '🧮',
        reward: '3-10 🪙',
        gradient: 'from-orange-400 to-red-400',
        border: 'border-orange-200',
    },
];

export default function GamesPage({ onBack }: GamesPageProps) {
    const { kidProfile } = useAuth();
    const [view, setView] = useState<GameView>('list');
    const [helperMsg, setHelperMsg] = useState('Выбери игру и заработай монеты! Я буду болеть за тебя! Чем лучше результат — тем больше монет!');
    const [helperMood, setHelperMood] = useState<'happy' | 'excited' | 'proud' | 'sad'>('happy');

    const increaseCoins = async (coins: number) => {
        const { data } = await supabase
            .from('wallets')
            .select('balance, id')
            .eq('kid_id', kidProfile?.id)
            .maybeSingle()
        const newCoins = (data?.balance ?? 0) + coins
        if (data) {
            await supabase
                .from('wallets')
                .update({ balance: newCoins })
                .eq('id', data.id)
        } else {
            await supabase
                .from('wallets')
                .insert({
                    kid_id: kidProfile?.id,
                    balance: newCoins,
                    total_earned: newCoins,
                })
        }
        await supabase
            .from('wallet_transactions')
            .insert({
                kid_id: kidProfile?.id,
                amount: coins,
                reason: "Сыграл в игру"
            })
    }

    function handleGameComplete(coins: number) {
        setView('list');
        if (coins >= 10) {
            setHelperMsg(`Потрясающе! ${coins} монет! Ты настоящий чемпион! Я так горжусь тобой!`);
            setHelperMood('proud');
        } else if (coins > 0) {
            setHelperMsg(`${coins} монет заработано! Неплохо! Попробуй ещё — будет ещё больше!`);
            setHelperMood('excited');
        } else {
            setHelperMsg('Не переживай! В следующий раз обязательно получится! Я в тебя верю!');
            setHelperMood('sad');
        }
        increaseCoins(coins)
    }
    if (view === 'pocket') return <PocketMoney onBack={() => setView('list')} onComplete={handleGameComplete} />;
    if (view === 'need-want') return <NeedWant onBack={() => setView('list')} onComplete={handleGameComplete} />;
    if (view === 'invest') return <Invest onBack={() => setView('list')} onComplete={handleGameComplete} />;
    if (view === 'memory') return <MemoryGame onBack={() => setView('list')} onComplete={handleGameComplete} />;
    if (view === 'math') return <MathGame onBack={() => setView('list')} onComplete={handleGameComplete} />;

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-300 via-teal-200 to-emerald-300 p-4">
            <header className="flex items-center gap-3 mb-5 pt-2">
                <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h1 className="text-2xl font-black text-gray-800">Мини-игры</h1>
                <span className="text-2xl ml-1">🎮</span>
            </header>

            <CharacterAvatar message={helperMsg} mood={helperMood} />

            <div className="space-y-4">
                {GAMES.map(game => (
                    <button
                        key={game.id}
                        onClick={() => setView(game.id)}
                        className={`w-full bg-white rounded-3xl shadow-lg p-5 flex items-center gap-4 border-2 ${game.border} active:scale-95 transition-all duration-200 hover:shadow-xl text-left`}
                    >
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${game.gradient} flex items-center justify-center text-4xl shadow-md flex-shrink-0`}>
                            {game.icon}
                        </div>
                        <div className="flex-1">
                            <h4 className="text-xl font-black text-gray-800">{game.title}</h4>
                            <p className="text-sm text-gray-500 font-medium">{game.description}</p>
                            <div className="mt-1 inline-flex items-center gap-1 bg-yellow-50 border border-yellow-200 rounded-full px-3 py-0.5">
                                <span className="text-xs font-bold text-yellow-700">Награда: {game.reward}</span>
                            </div>
                        </div>
                        <div className="text-gray-300 text-2xl font-black">›</div>
                    </button>
                ))}
            </div>

            {/* Tip */}
            <div className="mt-6 bg-white/70 rounded-2xl p-4 border-2 border-white">
                <p className="text-sm font-bold text-gray-600 text-center">
                    💡 Подсказка: Играй каждый день, чтобы быстрее накопить на мечту!
                </p>
            </div>
        </div>
    );
}
