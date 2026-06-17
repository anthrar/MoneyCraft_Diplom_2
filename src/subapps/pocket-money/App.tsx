import { useState } from 'react';
import { EXPENSES, REWARDS, TOTAL_BUDGET, type GameResult, type Reward } from './lib/gameData';
import StartScreen from './components/StartScreen';
import GameScreen from './components/GameScreen';
import EndScreen from './components/EndScreen';
import { ArrowLeft } from 'lucide-react';

type Screen = 'start' | 'game' | 'end';
type Props = { onBack: () => void; onComplete: (coins: number) => void };
function App({ onBack, onComplete }: Props) {
    const [screen, setScreen] = useState<Screen>('start');
    const [currentExpenseIndex, setCurrentExpenseIndex] = useState(0);
    const [balance, setBalance] = useState(TOTAL_BUDGET);
    const [results, setResults] = useState<GameResult[]>([]);
    const [currentReward, setCurrentReward] = useState<Reward | null>(null);
    const [displayedRewards, setDisplayedRewards] = useState<Set<string>>(new Set());

    const currentExpense = EXPENSES[currentExpenseIndex];

    function checkForReward(day: number) {
        const reward = REWARDS.find(r => r.day === day && !displayedRewards.has(r.id));
        if (reward) {
            setCurrentReward(reward);
            setDisplayedRewards(prev => new Set(prev).add(reward.id));
            return true;
        }
        return false;
    }

    function handleRewardComplete() {
        if (currentReward) {
            setBalance(prev => prev + currentReward.amount);
        }
        setCurrentReward(null);
    }

    function handleDecision(paid: boolean) {
        const expense = EXPENSES[currentExpenseIndex];
        const newBalance = paid ? balance - expense.amount : balance;

        setResults(prev => [...prev, { expense, paid }]);
        setBalance(newBalance);

        const nextIndex = currentExpenseIndex + 1;
        if (nextIndex >= EXPENSES.length) {
            setScreen('end');
        } else {
            setCurrentExpenseIndex(nextIndex);
            const nextExpense = EXPENSES[nextIndex];
            if (!checkForReward(nextExpense.day)) {
                // No reward, continue to next expense
            }
        }
    }

    function handleRestart() {
        setScreen('start');
        setCurrentExpenseIndex(0);
        setBalance(TOTAL_BUDGET);
        setResults([]);
        setCurrentReward(null);
        setDisplayedRewards(new Set());
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            <header className="bg-gradient-to-br from-blue-400 via-cyan-300 to-sky-400 flex items-center justify-between mb-4 pt-2 pb-2">
                <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h1 className="text-xl font-black text-white drop-shadow">Месяц с карманными деньгами</h1>
            </header>
            {screen === 'start' && (
                <StartScreen onStart={() => {
                    setScreen('game');
                    checkForReward(1);
                }} />
            )}
            {screen === 'game' && currentExpense && (
                <GameScreen
                    expense={currentExpense}
                    reward={currentReward}
                    balance={balance}
                    totalExpenses={EXPENSES.length}
                    currentIndex={currentExpenseIndex}
                    onPay={() => handleDecision(true)}
                    onSkip={() => handleDecision(false)}
                    onRewardComplete={handleRewardComplete}
                />
            )}
            {screen === 'end' && (
                <EndScreen
                    results={results}
                    finalBalance={balance}
                    onRestart={handleRestart}
                    onFinish={onComplete}
                />
            )}
        </div>
    );
}

export default App;
