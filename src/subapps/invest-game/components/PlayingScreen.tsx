import { useState, useCallback } from 'react';
import { AssetType, GameState, TurnResult } from '../types';
import { ASSETS, EDUCATIONAL_FACTS } from '../constants';
import { processTurn } from '../gameLogic';
import { AllocationSlider } from './AllocationSlider';
import { SummaryScreen } from './SummaryScreen';
import { TurnResultDisplay } from './TurnResultDisplay';
import { PiggyBank, Landmark, TrendingUp, ArrowRight } from 'lucide-react';

const ICON_MAP = { PiggyBank, Landmark, TrendingUp };

export function PlayingScreen({ initialState, onComplete }: {
    initialState: GameState,
    onComplete: (coins: number) => void
}) {
    const [state, setState] = useState<GameState>(initialState);
    const [allocation, setAllocation] = useState<Record<AssetType, number>>({
        piggybank: 0,
        deposit: 0,
        stocks: 0,
    });
    const [lastTurnResults, setLastTurnResults] = useState<TurnResult[] | null>(null);
    const [showResults, setShowResults] = useState(false);
    const [randomFact] = useState(() => EDUCATIONAL_FACTS[Math.floor(Math.random() * EDUCATIONAL_FACTS.length)]);

    const totalAllocated = Object.values(allocation).reduce((s, v) => s + v, 0);
    const canConfirm = totalAllocated === state.perTurnBudget;

    const handleConfirm = useCallback(() => {
        if (!canConfirm) return;
        const { newState, turnResults } = processTurn(state, allocation);
        setState(newState);
        setLastTurnResults(turnResults);
        setShowResults(true);
        setAllocation({ piggybank: 0, deposit: 0, stocks: 0 });
    }, [canConfirm, state, allocation]);

    const handleNextTurn = useCallback(() => {
        setShowResults(false);
        setLastTurnResults(null);
    }, []);

    const handleRestart = useCallback(() => {
        const fresh = { ...initialState, phase: 'playing' as const };
        setState(fresh);
        setAllocation({ piggybank: 0, deposit: 0, stocks: 0 });
        setLastTurnResults(null);
        setShowResults(false);
    }, [initialState]);

    if (state.phase === 'summary') {
        return <SummaryScreen state={state} onRestart={handleRestart} onComplete={onComplete} />;
    }

    const progress = ((state.currentTurn) / state.totalTurns) * 100;
    const portfolioTotal = Object.values(state.portfolio).reduce((s, v) => s + v, 0);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div className="max-w-2xl mx-auto p-4 pb-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <span className="text-slate-400 text-sm font-medium">Ход</span>
                        <span className="text-white font-bold text-lg">{state.currentTurn + 1}</span>
                        <span className="text-slate-500">/ {state.totalTurns}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-slate-400 text-sm">Итого:</span>
                        <span className={`font-bold text-lg ${portfolioTotal + state.balance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {portfolioTotal + state.balance > 0 ? '+' : ''}{portfolioTotal + state.balance} ₽
                        </span>
                    </div>
                </div>

                {/* Progress bar */}
                <div className="h-2 bg-slate-700 rounded-full mb-6 overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Portfolio snapshot */}
                {state.currentTurn > 0 && !showResults && (
                    <div className="grid grid-cols-3 gap-2 mb-6">
                        {ASSETS.map(asset => {
                            const Icon = ICON_MAP[asset.icon as keyof typeof ICON_MAP];
                            const val = state.portfolio[asset.id];
                            if (val === 0) return null;
                            return (
                                <div key={asset.id} className={`${asset.bgColor} rounded-lg p-3 text-center`}>
                                    <Icon className={`w-5 h-5 mx-auto mb-1 ${asset.color}`} />
                                    <div className="text-xs text-slate-500 mb-0.5">{asset.name}</div>
                                    <div className="font-bold text-slate-800 text-sm">{Math.round(val)} ₽</div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {showResults && lastTurnResults ? (
                    <TurnResultDisplay
                        results={lastTurnResults}
                        tip={state.diversificationTip}
                        fact={randomFact}
                        onNext={handleNextTurn}
                        turn={state.currentTurn}
                        totalTurns={state.totalTurns}
                    />
                ) : (
                    <>
                        <div className="mb-4">
                            <h2 className="text-white font-bold text-xl mb-1">
                                Распредели {state.perTurnBudget} ₽
                            </h2>
                            <p className="text-slate-400 text-sm">Реши, куда вложить деньги в этом месяце</p>
                        </div>

                        <AllocationSlider
                            allocation={allocation}
                            totalBudget={state.perTurnBudget}
                            onChange={setAllocation}
                        />

                        <button
                            onClick={handleConfirm}
                            disabled={!canConfirm}
                            className={`w-full mt-6 flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-lg transition-all duration-200 ${canConfirm
                                    ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] active:scale-95'
                                    : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                                }`}
                        >
                            <ArrowRight className="w-5 h-5" />
                            {state.currentTurn === 0 ? 'Сделать первый ход' : 'Следующий ход'}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
