import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { ArrowLeft, RotateCcw } from 'lucide-react';

type Props = { onBack: () => void; onComplete: (coins: number) => void };

const EMOJIS = ['🐶', '🐱', '🐸', '🦊', '🐼', '🦁', '🐯', '🐨'];

type Card = { id: number; emoji: string; flipped: boolean; matched: boolean };

function shuffle<T>(arr: T[]): T[] {
    return [...arr].sort(() => Math.random() - 0.5);
}

function makeCards(): Card[] {
    const pairs = [...EMOJIS, ...EMOJIS];
    return shuffle(pairs).map((emoji, id) => ({ id, emoji, flipped: false, matched: false }));
}

export default function MemoryGame({ onBack, onComplete }: Props) {
    const { kidProfile } = useAuth();
    const [cards, setCards] = useState<Card[]>(makeCards);
    const [selected, setSelected] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [locked, setLocked] = useState(false);
    const [finished, setFinished] = useState(false);
    const [coins, setCoins] = useState(0);
    const [startTime] = useState(Date.now());
    const [helperMsg, setHelperMsg] = useState('Запоминай, где какие картинки! Найди все одинаковые пары! Я верю в тебя!');
    const [helperMood, setHelperMood] = useState<'happy' | 'excited' | 'proud' | 'thinking' | 'cheerful'>('cheerful');

    const matchedCount = cards.filter(c => c.matched).length;

    const handleFinish = useCallback(async (finalMoves: number) => {
        const elapsed = (Date.now() - startTime) / 1000;
        let earned = 15;
        if (finalMoves > 20) earned = 10;
        if (finalMoves > 28) earned = 5;
        if (elapsed < 30) earned += 3;

        setCoins(earned);
        setFinished(true);
        setHelperMsg(`Ура! Все пары найдены за ${finalMoves} ходов! ${earned} монет тебе! Ты настоящий знаток памяти!`);
        setHelperMood('proud');

        if (kidProfile) {
            const [walletRes] = await Promise.all([
                supabase.from('wallets').select('balance, total_earned').eq('kid_id', kidProfile.id).maybeSingle(),
            ]);
            if (walletRes.data) {
                await supabase.from('wallets').update({
                    balance: walletRes.data.balance + earned,
                    total_earned: walletRes.data.total_earned + earned,
                }).eq('kid_id', kidProfile.id);
            }
            await supabase.from('wallet_transactions').insert({ kid_id: kidProfile.id, amount: earned, reason: 'Игра Мемори' });
            await supabase.from('game_scores').insert({ kid_id: kidProfile.id, game_name: 'memory', score: finalMoves, coins_earned: earned });
        }
    }, [kidProfile, startTime]);

    function flip(id: number) {
        if (locked || finished) return;
        const card = cards[id];
        if (card.flipped || card.matched || selected.includes(id)) return;

        const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c);
        setCards(newCards);
        const newSelected = [...selected, id];

        if (newSelected.length === 2) {
            setLocked(true);
            const newMoves = moves + 1;
            setMoves(newMoves);
            const [a, b] = newSelected;
            if (newCards[a].emoji === newCards[b].emoji) {
                const matched = newCards.map(c => newSelected.includes(c.id) ? { ...c, matched: true } : c);
                setCards(matched);
                setSelected([]);
                setLocked(false);
                setHelperMsg('Пара найдена! Отличная память! Продолжай в том же духе!');
                setHelperMood('excited');
                const allMatched = matched.every(c => c.matched);
                if (allMatched) handleFinish(newMoves);
            } else {
                setHelperMsg('Ой, не совпало... Не переживай! Попробуй ещё, у тебя получится!');
                setHelperMood('thinking');
                setTimeout(() => {
                    setCards(c => c.map(card => newSelected.includes(card.id) && !card.matched ? { ...card, flipped: false } : card));
                    setSelected([]);
                    setLocked(false);
                }, 900);
            }
        } else {
            setSelected(newSelected);
        }
    }

    function restart() {
        setCards(makeCards());
        setSelected([]);
        setMoves(0);
        setLocked(false);
        setFinished(false);
        setCoins(0);
        setHelperMsg('Новая игра! Я знаю, ты сможешь! Сосредоточься и запоминай!');
        setHelperMood('happy');
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-400 via-cyan-300 to-sky-400 p-4">
            <header className="flex items-center justify-between mb-4 pt-2">
                <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h1 className="text-xl font-black text-white drop-shadow">Мемори 🃏</h1>
                <div className="bg-white rounded-xl px-3 py-2 shadow-md">
                    <span className="font-black text-gray-700 text-sm">Ходов: {moves}</span>
                </div>
            </header>

            <CharacterAvatar message={helperMsg} mood={helperMood} />

            <div className="grid grid-cols-4 gap-2 mb-4">
                {cards.map(card => (
                    <button
                        key={card.id}
                        onClick={() => flip(card.id)}
                        className={`aspect-square rounded-2xl text-3xl flex items-center justify-center shadow-md transition-all duration-300 active:scale-90 ${card.flipped || card.matched
                                ? card.matched
                                    ? 'bg-green-400 border-2 border-green-300 scale-95'
                                    : 'bg-white border-2 border-blue-300'
                                : 'bg-gradient-to-br from-blue-500 to-indigo-600 border-2 border-blue-400 hover:scale-105 cursor-pointer'
                            }`}
                    >
                        {card.flipped || card.matched ? card.emoji : '❓'}
                    </button>
                ))}
            </div>

            <div className="flex items-center justify-between bg-white/80 rounded-2xl px-4 py-2 mb-4">
                <span className="font-bold text-gray-600 text-sm">Найдено: {matchedCount / 2} / {EMOJIS.length}</span>
                <button onClick={restart} className="flex items-center gap-1 text-blue-500 font-bold text-sm">
                    <RotateCcw size={14} /> Заново
                </button>
            </div>

            {finished && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-sm w-full">
                        <div className="text-6xl mb-3">🏆</div>
                        <h2 className="text-2xl font-black text-gray-800 mb-1">Победа!</h2>
                        <p className="text-gray-500 font-semibold mb-3">{moves} ходов</p>
                        <div className="bg-yellow-50 rounded-2xl p-4 mb-5">
                            <p className="text-4xl font-black text-yellow-600">+{coins} 🪙</p>
                            <p className="text-sm text-yellow-700 font-semibold">монет заработано!</p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={restart} className="flex-1 bg-blue-500 text-white rounded-xl py-3 font-black active:scale-95 transition-transform">
                                Ещё раз!
                            </button>
                            <button onClick={() => onComplete(coins)} className="flex-1 bg-green-500 text-white rounded-xl py-3 font-black active:scale-95 transition-transform">
                                В меню
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
