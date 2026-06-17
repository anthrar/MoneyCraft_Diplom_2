import { PiggyBank, Landmark, TrendingUp, PlayCircle } from 'lucide-react';
import { ASSETS } from '../constants';

const ICON_MAP = { PiggyBank, Landmark, TrendingUp };

export function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 mb-6 shadow-lg shadow-amber-500/20">
            <PiggyBank className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
            Выбери актив
          </h1>
          <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed">
            Научись управлять деньгами! Каждый ход ты получаешь 1000 ₽ и решаешь, куда их вложить.
          </p>
        </div>

        <div className="grid gap-4 mb-10">
          {ASSETS.map(asset => {
            const Icon = ICON_MAP[asset.icon as keyof typeof ICON_MAP];
            return (
              <div
                key={asset.id}
                className={`${asset.bgColor} ${asset.borderColor} border rounded-xl p-5 flex items-center gap-4 transition-transform hover:scale-[1.02]`}
              >
                <div className={`w-12 h-12 rounded-lg ${asset.color} bg-white/60 flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-slate-800">{asset.name}</h3>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      asset.riskLevel === 'none'
                        ? 'bg-emerald-200 text-emerald-800'
                        : asset.riskLevel === 'low'
                        ? 'bg-blue-200 text-blue-800'
                        : 'bg-amber-200 text-amber-800'
                    }`}>
                      {asset.riskLevel === 'none' ? 'без риска' : asset.riskLevel === 'low' ? 'низкий риск' : 'высокий риск'}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">{asset.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <button
            onClick={onStart}
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-105 transition-all duration-200 active:scale-95"
          >
            <PlayCircle className="w-6 h-6" />
            Начать игру
          </button>
          <p className="text-slate-500 text-sm mt-4">12 ходов — покажи, как ты умеешь обращаться с деньгами</p>
        </div>
      </div>
    </div>
  );
}
