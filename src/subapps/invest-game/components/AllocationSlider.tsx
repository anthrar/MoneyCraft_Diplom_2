import { AssetType } from '../types';
import { ASSETS } from '../constants';
import { PiggyBank, Landmark, TrendingUp, Minus, Plus } from 'lucide-react';

const ICON_MAP = { PiggyBank, Landmark, TrendingUp };

interface Props {
  allocation: Record<AssetType, number>;
  totalBudget: number;
  onChange: (allocation: Record<AssetType, number>) => void;
}

export function AllocationSlider({ allocation, totalBudget, onChange }: Props) {
  const totalAllocated = Object.values(allocation).reduce((s, v) => s + v, 0);
  const remaining = totalBudget - totalAllocated;

  function adjust(assetId: AssetType, delta: number) {
    const current = allocation[assetId];
    const newVal = Math.max(0, Math.min(totalBudget, current + delta));
    if (newVal === current) return;

    const newAllocation = { ...allocation, [assetId]: newVal };

    const newTotal = Object.values(newAllocation).reduce((s, v) => s + v, 0);
    if (newTotal > totalBudget) return;

    onChange(newAllocation);
  }

  function setExact(assetId: AssetType, value: string) {
    const num = parseInt(value) || 0;
    const clamped = Math.max(0, Math.min(totalBudget, num));
    const newAllocation = { ...allocation, [assetId]: clamped };

    const otherTotal = (Object.keys(newAllocation) as AssetType[])
      .filter(k => k !== assetId)
      .reduce((s, k) => s + newAllocation[k], 0);

    if (otherTotal + clamped > totalBudget) {
      const maxAllowed = totalBudget - otherTotal;
      newAllocation[assetId] = Math.max(0, maxAllowed);
    }

    onChange(newAllocation);
  }

  const pct = (val: number) => totalBudget > 0 ? Math.round((val / totalBudget) * 100) : 0;

  return (
    <div className="space-y-4">
      {ASSETS.map(asset => {
        const Icon = ICON_MAP[asset.icon as keyof typeof ICON_MAP];
        const amount = allocation[asset.id];
        const percentage = pct(amount);

        return (
          <div
            key={asset.id}
            className={`${asset.bgColor} ${asset.borderColor} border rounded-xl p-4 transition-all duration-200`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={`w-10 h-10 rounded-lg ${asset.color} bg-white/60 flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-800">{asset.name}</h3>
                  <span className="text-sm font-semibold text-slate-500">{percentage}%</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => adjust(asset.id, -100)}
                disabled={amount <= 0}
                className="w-9 h-9 rounded-lg bg-white/70 hover:bg-white text-slate-700 flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4" />
              </button>

              <div className="flex-1">
                <div className="h-3 bg-white/60 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      asset.id === 'piggybank'
                        ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                        : asset.id === 'deposit'
                        ? 'bg-gradient-to-r from-blue-400 to-blue-500'
                        : 'bg-gradient-to-r from-amber-400 to-orange-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>

              <button
                onClick={() => adjust(asset.id, 100)}
                disabled={remaining <= 0 && amount < totalBudget}
                className="w-9 h-9 rounded-lg bg-white/70 hover:bg-white text-slate-700 flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
              </button>

              <div className="w-24 flex-shrink-0">
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setExact(asset.id, e.target.value)}
                    className="w-full bg-white/80 rounded-lg px-3 py-1.5 text-center font-semibold text-slate-800 text-sm border-0 focus:ring-2 focus:ring-amber-400/50 outline-none"
                    min={0}
                    max={totalBudget}
                    step={100}
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">₽</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      <div className={`mt-4 rounded-xl p-4 text-center transition-all duration-300 ${
        remaining === 0
          ? 'bg-emerald-50 border border-emerald-300'
          : remaining > 0
          ? 'bg-amber-50 border border-amber-300'
          : 'bg-red-50 border border-red-300'
      }`}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-600">Осталось распределить:</span>
          <span className={`font-bold text-lg ${
            remaining === 0 ? 'text-emerald-600' : remaining > 0 ? 'text-amber-600' : 'text-red-600'
          }`}>
            {remaining} ₽
          </span>
        </div>
      </div>
    </div>
  );
}
