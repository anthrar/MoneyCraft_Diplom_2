import { useState } from 'react';
import { AlertCircle, CheckCircle2, XCircle, Coins } from 'lucide-react';
import { type Expense, type Reward, TOTAL_BUDGET, CATEGORY_LABELS, CATEGORY_COLORS } from '../lib/gameData';
import RewardModal from './RewardModal';

interface Props {
  expense: Expense;
  reward: Reward | null;
  balance: number;
  totalExpenses: number;
  currentIndex: number;
  onPay: () => void;
  onSkip: () => void;
  onRewardComplete: () => void;
}

export default function GameScreen({ expense, reward, balance, totalExpenses, currentIndex, onPay, onSkip, onRewardComplete }: Props) {
  const [decision, setDecision] = useState<'pay' | 'skip' | null>(null);
  const canAfford = balance >= expense.amount;
  const progressPercent = (currentIndex / totalExpenses) * 100;
  const balancePercent = (balance / TOTAL_BUDGET) * 100;

  function handlePay() {
    if (!canAfford) return;
    setDecision('pay');
    setTimeout(() => {
      setDecision(null);
      onPay();
    }, 600);
  }

  function handleSkip() {
    setDecision('skip');
    setTimeout(() => {
      setDecision(null);
      onSkip();
    }, 600);
  }

  const balanceColor = balancePercent > 50
    ? 'text-emerald-600'
    : balancePercent > 25
      ? 'text-amber-600'
      : 'text-red-600';

  const balanceBarColor = balancePercent > 50
    ? 'bg-emerald-400'
    : balancePercent > 25
      ? 'bg-amber-400'
      : 'bg-red-400';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {reward && <RewardModal reward={reward} onComplete={onRewardComplete} />}
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">День {expense.day} из 30</p>
            <p className="text-sm text-slate-500">Трата {currentIndex + 1} из {totalExpenses}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Баланс</p>
            <p className={`text-xl font-bold ${balanceColor}`}>
              {balance} <span className="text-sm font-normal">вк</span>
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-slate-100 rounded-full mb-1 overflow-hidden">
          <div
            className="h-full bg-blue-400 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="h-1.5 bg-slate-100 rounded-full mb-8 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${balanceBarColor}`}
            style={{ width: `${balancePercent}%` }}
          />
        </div>

        {/* Expense card */}
        <div
          className={`bg-white rounded-3xl shadow-md border border-slate-100 p-6 mb-6 transition-all duration-300 ${
            decision === 'pay'
              ? 'border-emerald-300 shadow-emerald-100 scale-95 opacity-70'
              : decision === 'skip'
                ? 'border-slate-200 scale-95 opacity-50'
                : ''
          }`}
        >
          {/* Category badge */}
          <div className="flex items-center justify-between mb-5">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${CATEGORY_COLORS[expense.category]}`}>
              {CATEGORY_LABELS[expense.category]}
            </span>
            {expense.isRequired && (
              <span className="flex items-center gap-1 text-xs font-semibold text-red-500 bg-red-50 px-3 py-1 rounded-full border border-red-100">
                <AlertCircle className="w-3 h-3" />
                Обязательно
              </span>
            )}
          </div>

          {/* Icon and title */}
          <div className="text-center mb-5">
            <div className="text-5xl mb-3">{expense.icon}</div>
            <h2 className="text-xl font-bold text-slate-800 mb-1">{expense.title}</h2>
            <p className="text-slate-500 text-sm">{expense.description}</p>
          </div>

          {/* Amount */}
          <div className="flex items-center justify-center gap-2 bg-slate-50 rounded-2xl py-4 mb-4">
            <Coins className="w-5 h-5 text-amber-500" />
            <span className="text-3xl font-bold text-slate-800">{expense.amount}</span>
            <span className="text-slate-400 text-sm font-medium">викоинов</span>
          </div>

          {/* After payment balance preview */}
          {canAfford && (
            <p className="text-center text-sm text-slate-400">
              После оплаты останется: <span className="font-semibold text-slate-600">{balance - expense.amount} вк</span>
            </p>
          )}
          {!canAfford && (
            <div className="flex items-center justify-center gap-1.5 text-red-500 text-sm font-medium">
              <AlertCircle className="w-4 h-4" />
              Не хватает {expense.amount - balance} викоинов
            </div>
          )}

          {/* Consequence warning */}
          {expense.consequence && !expense.isRequired && (
            <div className="mt-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2.5 text-sm text-amber-700">
              Если пропустить: {expense.consequence}
            </div>
          )}
          {expense.consequence && expense.isRequired && (
            <div className="mt-3 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5 text-sm text-red-600">
              Последствия: {expense.consequence}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleSkip}
            disabled={decision !== null}
            className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-600 font-semibold py-4 px-6 rounded-2xl transition-all duration-150 disabled:opacity-50"
          >
            <XCircle className="w-5 h-5" />
            Пропустить
          </button>
          <button
            onClick={handlePay}
            disabled={!canAfford || decision !== null}
            className={`flex items-center justify-center gap-2 font-semibold py-4 px-6 rounded-2xl transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed ${
              canAfford
                ? 'bg-emerald-400 hover:bg-emerald-500 active:bg-emerald-600 text-white shadow-lg shadow-emerald-100 hover:-translate-y-0.5 active:translate-y-0'
                : 'bg-slate-200 text-slate-400'
            }`}
          >
            <CheckCircle2 className="w-5 h-5" />
            Заплатить
          </button>
        </div>
      </div>
    </div>
  );
}
