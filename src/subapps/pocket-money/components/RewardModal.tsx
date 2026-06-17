import { useEffect, useState } from 'react';
import { Gift, Coins } from 'lucide-react';
import { type Reward } from '../lib/gameData';

interface Props {
  reward: Reward;
  onComplete: () => void;
}

export default function RewardModal({ reward, onComplete }: Props) {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div
        className={`bg-white rounded-3xl shadow-2xl max-w-sm w-full transform transition-all duration-500 ${
          animate
            ? 'scale-100 opacity-100'
            : 'scale-75 opacity-0'
        }`}
      >
        <div className="p-8 text-center">
          {/* Animated gift icon */}
          <div
            className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-300 to-emerald-400 mb-6 shadow-lg transform transition-all duration-700 ${
              animate ? 'scale-100 rotate-0' : 'scale-50 -rotate-12'
            }`}
          >
            <Gift className="w-10 h-10 text-white" />
          </div>

          {/* Large emoji */}
          <div className={`text-6xl mb-4 transform transition-all duration-500 ${
            animate ? 'scale-100' : 'scale-0'
          }`}>
            {reward.icon}
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-slate-800 mb-2">{reward.title}</h2>
          <p className="text-slate-500 text-sm mb-6">{reward.reason}</p>

          {/* Amount */}
          <div className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl py-5 mb-6 border border-green-100">
            <Coins className="w-6 h-6 text-green-500" />
            <span className="text-4xl font-bold text-green-600">+{reward.amount}</span>
            <span className="text-slate-500 font-medium">викоинов</span>
          </div>

          {/* Description */}
          <p className="text-slate-600 text-sm leading-relaxed mb-6">
            {reward.description}
          </p>

          {/* Continue hint */}
          <p className="text-xs text-slate-400 animate-pulse">
            Продолжаем дальше...
          </p>
        </div>
      </div>
    </div>
  );
}
