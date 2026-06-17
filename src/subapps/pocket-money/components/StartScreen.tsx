import { Coins, Calendar, TrendingUp, ShoppingCart } from 'lucide-react';
import { TOTAL_BUDGET, TOTAL_DAYS } from '../lib/gameData';

interface Props {
  onStart: () => void;
}

export default function StartScreen({ onStart }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-400 shadow-lg shadow-amber-200 mb-6">
            <Coins className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-3 leading-tight">
            Месяц с<br />карманными деньгами
          </h1>
          <p className="text-slate-500 text-lg leading-relaxed">
            Научись управлять деньгами и планировать расходы
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Как играть</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Coins className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <p className="font-medium text-slate-700 text-sm">Начальный бюджет</p>
                <p className="text-slate-500 text-sm">Тебе выдают <span className="font-bold text-amber-600">{TOTAL_BUDGET} викоинов</span> на весь месяц</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Calendar className="w-4 h-4 text-blue-500" />
              </div>
              <div>
                <p className="font-medium text-slate-700 text-sm">Каждый день — новые траты</p>
                <p className="text-slate-500 text-sm">В течение {TOTAL_DAYS} дней появляются разные расходы — реши, платить или нет</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <div>
                <p className="font-medium text-slate-700 text-sm">Приоритизируй</p>
                <p className="text-slate-500 text-sm">Некоторые расходы обязательны, другие — по желанию. Планируй мудро!</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <ShoppingCart className="w-4 h-4 text-rose-500" />
              </div>
              <div>
                <p className="font-medium text-slate-700 text-sm">Оценка в конце</p>
                <p className="text-slate-500 text-sm">Узнай, сколько сэкономил и какой ты финансовый менеджер</p>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onStart}
          className="w-full bg-amber-400 hover:bg-amber-500 active:bg-amber-600 text-white font-bold text-lg py-4 px-8 rounded-2xl transition-all duration-150 shadow-lg shadow-amber-200 hover:shadow-amber-300 hover:-translate-y-0.5 active:translate-y-0"
        >
          Начать игру
        </button>

        <p className="text-center text-slate-400 text-sm mt-4">
          Продолжительность: ~5 минут
        </p>
      </div>
    </div>
  );
}
