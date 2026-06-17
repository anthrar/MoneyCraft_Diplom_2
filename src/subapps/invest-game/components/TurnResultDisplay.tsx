import { TurnResult } from '../types';
import { ASSETS } from '../constants';
import { PiggyBank, Landmark, TrendingUp, ArrowRight, Lightbulb, BookOpen } from 'lucide-react';

const ICON_MAP = { PiggyBank, Landmark, TrendingUp };

interface Props {
  results: TurnResult[];
  tip: string | null;
  fact: string;
  onNext: () => void;
  turn: number;
  totalTurns: number;
}

export function TurnResultDisplay({ results, tip, fact, onNext, turn, totalTurns }: Props) {
  const totalProfit = results.reduce((s, r) => s + r.profit, 0);

  return (
    <div className="animate-fadeIn">
      <div className="text-center mb-6">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 ${
          totalProfit > 0
            ? 'bg-emerald-100'
            : totalProfit < 0
            ? 'bg-red-100'
            : 'bg-slate-100'
        }`}>
          {totalProfit > 0 ? (
            <span className="text-3xl">+</span>
          ) : totalProfit < 0 ? (
            <span className="text-3xl">-</span>
          ) : (
            <span className="text-3xl">=</span>
          )}
        </div>
        <h2 className="text-white font-bold text-2xl mb-1">
          {totalProfit > 0 ? 'Прибыль!' : totalProfit < 0 ? 'Убыток' : 'Без изменений'}
        </h2>
        <p className={`text-3xl font-bold ${
          totalProfit > 0 ? 'text-emerald-400' : totalProfit < 0 ? 'text-red-400' : 'text-slate-400'
        }`}>
          {totalProfit > 0 ? '+' : ''}{totalProfit} ₽
        </p>
      </div>

      <div className="space-y-3 mb-6">
        {results.map((result, i) => {
          const asset = ASSETS.find(a => a.id === result.asset)!;
          const Icon = ICON_MAP[asset.icon as keyof typeof ICON_MAP];
          const isPositive = result.profit >= 0;
          const pctReturn = Math.round(result.returnRate * 100);

          return (
            <div
              key={i}
              className={`${asset.bgColor} ${asset.borderColor} border rounded-xl p-4 animate-slideIn`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${asset.color} bg-white/60 flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-slate-800">{asset.name}</div>
                  <div className="text-sm text-slate-500">
                    Вложено {result.amountInvested} ₽
                    <span className="mx-1">·</span>
                    Доходность {pctReturn > 0 ? '+' : ''}{pctReturn}%
                  </div>
                </div>
                <div className={`font-bold text-lg ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                  {isPositive ? '+' : ''}{result.profit} ₽
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {tip && (
        <div className="bg-amber-900/30 border border-amber-700/50 rounded-xl p-4 mb-4 flex gap-3">
          <Lightbulb className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-amber-200 text-sm leading-relaxed">{tip}</p>
        </div>
      )}

      {turn % 3 === 0 && (
        <div className="bg-blue-900/30 border border-blue-700/50 rounded-xl p-4 mb-4 flex gap-3">
          <BookOpen className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-blue-200 text-sm leading-relaxed">{fact}</p>
        </div>
      )}

      <button
        onClick={onNext}
        className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] transition-all duration-200 active:scale-95"
      >
        <ArrowRight className="w-5 h-5" />
        {turn < totalTurns ? `Ход ${turn + 1}` : 'Подвести итоги'}
      </button>
    </div>
  );
}
