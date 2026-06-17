import { GameState, AssetType } from '../types';
import { ASSETS, EDUCATIONAL_FACTS } from '../constants';
import { getSummaryData } from '../gameLogic';
import { PiggyBank, Landmark, TrendingUp, RotateCcw, Trophy, AlertTriangle, BarChart3, CheckCircle2 } from 'lucide-react';

const ICON_MAP = { PiggyBank, Landmark, TrendingUp };

interface Props {
    state: GameState;
    onRestart: () => void;
    onComplete: (coins: number) => void;
}

export function SummaryScreen({ state, onRestart, onComplete }: Props) {
    const { totalInvested, byAsset, uniqueAssets } = getSummaryData(state);
    const portfolioTotal = Object.values(state.portfolio).reduce((s, v) => s + v, 0);
    const netReturn = totalInvested > 0 ? ((portfolioTotal - totalInvested) / totalInvested * 100).toFixed(1) : '0';
    const isProfit = portfolioTotal >= totalInvested;

    const diversificationScore = uniqueAssets === 3 ? 'отлично' : uniqueAssets === 2 ? 'хорошо' : 'можно лучше';
    const diversColor = uniqueAssets === 3 ? 'text-emerald-400' : uniqueAssets === 2 ? 'text-amber-400' : 'text-red-400';

    const maxBar = Math.max(...(Object.keys(byAsset) as AssetType[]).map(a => byAsset[a].returned), 1);

    const finalFact = EDUCATIONAL_FACTS[Math.floor(Math.random() * EDUCATIONAL_FACTS.length)];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full animate-fadeIn">
                <div className="text-center mb-8">
                    <div className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-6 ${isProfit ? 'bg-gradient-to-br from-emerald-400 to-green-500' : 'bg-gradient-to-br from-red-400 to-rose-500'
                        } shadow-lg`}>
                        <Trophy className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Игра окончена!</h1>
                    <p className="text-slate-400">12 ходов позади — давай посмотрим на результаты</p>
                </div>

                {/* Main result card */}
                <div className={`rounded-2xl p-6 mb-6 border ${isProfit
                        ? 'bg-emerald-900/20 border-emerald-700/40'
                        : 'bg-red-900/20 border-red-700/40'
                    }`}>
                    <div className="text-center">
                        <p className="text-slate-400 text-sm mb-1">Общий результат</p>
                        <p className={`text-5xl font-bold mb-2 ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}>
                            {portfolioTotal > totalInvested ? '+' : ''}{Math.round(portfolioTotal - totalInvested)} ₽
                        </p>
                        <p className="text-slate-400">
                            Вложено {totalInvested} ₽ · Получено {Math.round(portfolioTotal)} ₽ · Доходность {Number(netReturn) > 0 ? '+' : ''}{netReturn}%
                        </p>
                    </div>
                </div>

                {/* Breakdown by asset */}
                <div className="bg-slate-800/60 rounded-2xl p-6 mb-6 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-5">
                        <BarChart3 className="w-5 h-5 text-amber-400" />
                        <h2 className="text-white font-bold text-lg">Разбивка по активам</h2>
                    </div>

                    <div className="space-y-4">
                        {(Object.keys(byAsset) as AssetType[]).map(assetId => {
                            const data = byAsset[assetId];
                            if (data.count === 0) return null;
                            const asset = ASSETS.find(a => a.id === assetId)!;
                            const Icon = ICON_MAP[asset.icon as keyof typeof ICON_MAP];
                            const assetProfit = data.returned - data.invested;
                            const barWidth = (data.returned / maxBar) * 100;
                            const pctReturn = data.invested > 0
                                ? ((assetProfit / data.invested) * 100).toFixed(1)
                                : '0';

                            return (
                                <div key={assetId}>
                                    <div className="flex items-center gap-2 mb-2">
                                        <Icon className={`w-4 h-4 ${asset.color}`} />
                                        <span className="text-white font-semibold text-sm">{asset.name}</span>
                                        <span className="text-slate-500 text-xs ml-auto">
                                            {data.count} {data.count === 1 ? 'ход' : data.count < 5 ? 'хода' : 'ходов'}
                                        </span>
                                    </div>
                                    <div className="h-6 bg-slate-700/50 rounded-full overflow-hidden mb-1">
                                        <div
                                            className={`h-full rounded-full transition-all duration-700 ${assetId === 'piggybank'
                                                    ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                                                    : assetId === 'deposit'
                                                        ? 'bg-gradient-to-r from-blue-400 to-blue-500'
                                                        : 'bg-gradient-to-r from-amber-400 to-orange-500'
                                                }`}
                                            style={{ width: `${barWidth}%` }}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-slate-400">
                                            Вложено: {data.invested} ₽ → Получено: {Math.round(data.returned)} ₽
                                        </span>
                                        <span className={`font-semibold ${assetProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {assetProfit > 0 ? '+' : ''}{Math.round(assetProfit)} ₽ ({Number(pctReturn) > 0 ? '+' : ''}{pctReturn}%)
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Diversification score */}
                <div className="bg-slate-800/60 rounded-2xl p-6 mb-6 border border-slate-700/50">
                    <div className="flex items-center gap-2 mb-3">
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                        <h2 className="text-white font-bold text-lg">Диверсификация</h2>
                    </div>
                    <p className="text-slate-300 text-sm mb-3">
                        Ты использовал {uniqueAssets} из 3 доступных активов — <span className={`font-bold ${diversColor}`}>{diversificationScore}</span>!
                    </p>
                    {uniqueAssets < 3 && (
                        <p className="text-amber-300/80 text-sm">
                            Попробуй в следующий раз распределить деньги между всеми тремя активами — это снижает риск!
                        </p>
                    )}
                    {uniqueAssets === 3 && (
                        <p className="text-emerald-300/80 text-sm">
                            Отличная стратегия! Распределение между разными активами помогает снизить риски.
                        </p>
                    )}
                </div>

                {/* Educational fact */}
                <div className="bg-blue-900/20 border border-blue-700/30 rounded-xl p-4 mb-6 flex gap-3">
                    <BarChart3 className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                    <p className="text-blue-200 text-sm leading-relaxed">{finalFact}</p>
                </div>

                <button
                    onClick={onRestart}
                    className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] transition-all duration-200 active:scale-95"
                >
                    <RotateCcw className="w-5 h-5" />
                    Играть снова
                </button>
                <button

                    onClick={() => onComplete(isProfit ? 15 : 5)}
                    className="mt-2 w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white font-bold text-base py-4 px-8 rounded-2xl transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
                >
                    <CheckCircle2 className="w-5 h-5" />
                    Закончить
                </button>
            </div>
        </div>
    );
}
