import { Trophy, RotateCcw, CheckCircle2, XCircle, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { type GameResult, TOTAL_BUDGET, CATEGORY_LABELS, CATEGORY_COLORS } from '../lib/gameData';

interface Props {
    results: GameResult[];
    finalBalance: number;
    onRestart: () => void;
    onFinish: (coins: number) => void
}

interface CategoryStat {
    category: string;
    spent: number;
    count: number;
}
type GameRating = {
    grade: string;
    title: string;
    description: string;
    color: string;
    bgColor: string;
}
function getRating(finalBalance: number, missedRequired: number): GameRating {
    if (missedRequired === 0 && finalBalance >= 200) {
        return { grade: 'A', title: 'Финансовый гений!', description: 'Ты справился со всеми обязательными расходами и ещё отложил на будущее. Отличный результат!', color: 'text-emerald-700', bgColor: 'bg-emerald-50 border-emerald-200' };
    }
    if (missedRequired === 0 && finalBalance >= 50) {
        return { grade: 'B', title: 'Умный планировщик', description: 'Все важные расходы покрыты, немного осталось в запасе. Хорошая работа!', color: 'text-blue-700', bgColor: 'bg-blue-50 border-blue-200' };
    }
    if (missedRequired <= 2 && finalBalance >= 0) {
        return { grade: 'C', title: 'Учишься планировать', description: 'Почти справился, но пара обязательных трат была пропущена. В следующий раз будет лучше!', color: 'text-amber-700', bgColor: 'bg-amber-50 border-amber-200' };
    }
    if (finalBalance < 0 || missedRequired > 4) {
        return { grade: 'D', title: 'Нужно больше практики', description: 'Деньги кончились или важные расходы не были покрыты. Попробуй ещё раз!', color: 'text-red-700', bgColor: 'bg-red-50 border-red-200' };
    }
    return { grade: 'C', title: 'Неплохо!', description: 'Ты справляешься, но есть куда расти в планировании бюджета.', color: 'text-amber-700', bgColor: 'bg-amber-50 border-amber-200' };
}
function getCoins(rating: GameRating): number {
    switch (rating.grade) {
        case "A": return 15;
        case "B": return 10;
        case "C": return 8;
        case "D": return 5;
    }
    return 5;
}

export default function EndScreen({ results, finalBalance, onRestart, onFinish }: Props) {
    const totalSpent = TOTAL_BUDGET - finalBalance;
    const paidResults = results.filter(r => r.paid);
    const skippedResults = results.filter(r => !r.paid);
    const missedRequired = results.filter(r => !r.paid && r.expense.isRequired).length;
    const savedOnFun = results.filter(r => !r.paid && !r.expense.isRequired).reduce((sum, r) => sum + r.expense.amount, 0);

    const categoryStats: Record<string, CategoryStat> = {};
    paidResults.forEach(r => {
        const cat = r.expense.category;
        if (!categoryStats[cat]) {
            categoryStats[cat] = { category: cat, spent: 0, count: 0 };
        }
        categoryStats[cat].spent += r.expense.amount;
        categoryStats[cat].count += 1;
    });

    const sortedCategories = Object.values(categoryStats).sort((a, b) => b.spent - a.spent);
    const rating = getRating(finalBalance, missedRequired);

    return (
        <div className="min-h-screen flex flex-col items-center py-10 px-4">
            <div className="w-full max-w-lg">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-400 shadow-lg shadow-amber-200 mb-4">
                        <Trophy className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-slate-800 mb-1">Месяц завершён!</h1>
                    <p className="text-slate-500">Вот что получилось</p>
                </div>

                {/* Rating card */}
                <div className={`rounded-2xl border p-6 mb-5 ${rating.bgColor}`}>
                    <div className="flex items-center gap-4">
                        <div className={`text-5xl font-black ${rating.color}`}>{rating.grade}</div>
                        <div>
                            <p className={`font-bold text-lg ${rating.color}`}>{rating.title}</p>
                            <p className="text-slate-600 text-sm leading-relaxed">{rating.description}</p>
                        </div>
                    </div>
                </div>

                {/* Key stats */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <TrendingDown className="w-4 h-4 text-rose-400" />
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Потрачено</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{totalSpent} <span className="text-sm font-normal text-slate-400">вк</span></p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <TrendingUp className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Осталось</span>
                        </div>
                        <p className={`text-2xl font-bold ${finalBalance > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {finalBalance} <span className="text-sm font-normal text-slate-400">вк</span>
                        </p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <CheckCircle2 className="w-4 h-4 text-blue-400" />
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Оплачено</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{paidResults.length} <span className="text-sm font-normal text-slate-400">трат</span></p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
                        <div className="flex items-center gap-2 mb-1">
                            <Minus className="w-4 h-4 text-amber-400" />
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Сэкономлено</span>
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{savedOnFun} <span className="text-sm font-normal text-slate-400">вк</span></p>
                    </div>
                </div>

                {/* Category breakdown */}
                {sortedCategories.length > 0 && (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 mb-5">
                        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Расходы по категориям</h3>
                        <div className="space-y-3">
                            {sortedCategories.map(stat => {
                                const pct = Math.round((stat.spent / totalSpent) * 100);
                                return (
                                    <div key={stat.category}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className={`font-medium px-2 py-0.5 rounded-md border text-xs ${CATEGORY_COLORS[stat.category as keyof typeof CATEGORY_COLORS]}`}>
                                                {CATEGORY_LABELS[stat.category as keyof typeof CATEGORY_LABELS]}
                                            </span>
                                            <span className="font-semibold text-slate-700">{stat.spent} вк</span>
                                        </div>
                                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-blue-400 rounded-full"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Missed required expenses */}
                {missedRequired > 0 && (
                    <div className="bg-red-50 border border-red-100 rounded-2xl p-5 mb-5">
                        <h3 className="text-sm font-semibold text-red-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                            <XCircle className="w-4 h-4" />
                            Пропущено обязательных: {missedRequired}
                        </h3>
                        <div className="space-y-2">
                            {results.filter(r => !r.paid && r.expense.isRequired).map(r => (
                                <div key={r.expense.id} className="flex items-center gap-2 text-sm text-red-700">
                                    <span>{r.expense.icon}</span>
                                    <span className="font-medium">{r.expense.title}</span>
                                    <span className="text-red-400 ml-auto">−{r.expense.amount} вк</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Skipped optional */}
                {skippedResults.filter(r => !r.expense.isRequired).length > 0 && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 mb-6">
                        <h3 className="text-sm font-semibold text-emerald-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Отказался от развлечений (молодец!)
                        </h3>
                        <div className="space-y-2">
                            {skippedResults.filter(r => !r.expense.isRequired).map(r => (
                                <div key={r.expense.id} className="flex items-center gap-2 text-sm text-emerald-700">
                                    <span>{r.expense.icon}</span>
                                    <span className="font-medium">{r.expense.title}</span>
                                    <span className="text-emerald-500 ml-auto">+{r.expense.amount} вк сэкономлено</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <button
                    onClick={onRestart}
                    className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white font-bold text-base py-4 px-8 rounded-2xl transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
                >
                    <RotateCcw className="w-5 h-5" />
                    Сыграть снова
                </button>
                <button

                    onClick={() => onFinish(getCoins(rating))}
                    className="mt-2 w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white font-bold text-base py-4 px-8 rounded-2xl transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
                >
                    <CheckCircle2 className="w-5 h-5" />
                    Закончить
                </button>
            </div>
        </div>
    );
}
