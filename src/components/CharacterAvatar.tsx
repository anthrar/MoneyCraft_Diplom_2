import { useState, useEffect, useRef } from 'react';

export type CharacterMood =
  | 'happy'
  | 'excited'
  | 'proud'
  | 'thinking'
  | 'sad'
  | 'cheerful'
  | 'surprised'
  | 'love';

export type CharacterMessage = {
  text: string;
  mood: CharacterMood;
  autoHide?: number;
};

type CharacterAvatarProps = {
  message: string;
  mood?: CharacterMood;
  autoHide?: number;
  compact?: boolean;
};

const MOOD_CONFIG: Record<CharacterMood, { eyes: string; mouth: string; bgColor: string; animation: string; sparkle: boolean }> = {
  happy: { eyes: '◠', mouth: '‿', bgColor: 'from-yellow-300 to-orange-300', animation: 'bounce', sparkle: true },
  excited: { eyes: '★', mouth: '◉', bgColor: 'from-pink-400 to-rose-400', animation: 'wiggle', sparkle: true },
  proud: { eyes: '◠', mouth: '▽', bgColor: 'from-green-400 to-emerald-400', animation: 'glow', sparkle: true },
  thinking: { eyes: '●', mouth: '―', bgColor: 'from-blue-400 to-cyan-400', animation: 'tilt', sparkle: false },
  sad: { eyes: '╥', mouth: '︿', bgColor: 'from-blue-300 to-blue-400', animation: 'droop', sparkle: false },
  cheerful: { eyes: '^', mouth: '◡', bgColor: 'from-amber-300 to-yellow-400', animation: 'dance', sparkle: true },
  surprised: { eyes: '○', mouth: '○', bgColor: 'from-purple-400 to-pink-400', animation: 'bounce', sparkle: true },
  love: { eyes: '♥', mouth: '‿', bgColor: 'from-pink-400 to-red-400', animation: 'pulse', sparkle: true },
};

const CHARACTER_NAME = 'Фокси';

const TAUNTS = [
  'Привет, друг!',
  'Я в тебя верю!',
  'Ты молодец!',
  'Давай вместе!',
  'У тебя получится!',
];

export default function CharacterAvatar({ message, mood = 'happy', autoHide, compact = false }: CharacterAvatarProps) {
  const [visible, setVisible] = useState(true);
  const [speechBubble, setSpeechBubble] = useState(true);
  const [entryAnimation, setEntryAnimation] = useState(true);
  const [taunt] = useState(() => TAUNTS[Math.floor(Math.random() * TAUNTS.length)]);
  const speechRef = useRef<HTMLDivElement>(null);

  const config = MOOD_CONFIG[mood];

  useEffect(() => {
    setVisible(true);
    setSpeechBubble(true);
    setEntryAnimation(true);
    const t = setTimeout(() => setEntryAnimation(false), 500);
    return () => clearTimeout(t);
  }, [message]);

  useEffect(() => {
    if (autoHide) {
      const t = setTimeout(() => {
        setSpeechBubble(false);
        setTimeout(() => setVisible(false), 300);
      }, autoHide);
      return () => clearTimeout(t);
    }
  }, [autoHide, message]);

  if (!visible) return null;

  const getCharacterStyle = () => {
    const animations: Record<string, string> = {
      bounce: 'animate-bounce',
      wiggle: 'animate-wiggle',
      glow: 'animate-pulse',
      tilt: '[transform:rotate(-5deg)]',
      droop: '[transform:translateY(4px)]',
      dance: 'animate-bounce',
      pulse: 'animate-pulse',
    };
    return animations[config.animation] || '';
  };

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div
          className={`w-12 h-12 rounded-full bg-gradient-to-br ${config.bgColor} flex items-center justify-center shadow-lg flex-shrink-0 transition-all duration-300 ${entryAnimation ? 'scale-0' : 'scale-100'} ${getCharacterStyle()}`}
        >
          <span className="text-xl">
            {mood === 'happy' || mood === 'cheerful' ? '🦊' : mood === 'sad' ? '🥺' : mood === 'proud' ? '🌟' : mood === 'excited' ? '✨' : mood === 'love' ? '💕' : '🦊'}
          </span>
        </div>
        {speechBubble && (
          <div className="bg-white rounded-xl px-3 py-2 shadow-md border-2 border-yellow-200 max-w-[200px]">
            <p className="text-sm font-semibold text-gray-700">{message}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center mb-6">
      {/* Character body */}
      <div
        className={`relative transition-all duration-500 ${entryAnimation ? 'opacity-0 scale-50 translate-y-8' : 'opacity-100 scale-100 translate-y-0'}`}
      >
        {/* Sparkles */}
        {config.sparkle && (
          <>
            <div className="absolute -left-3 -top-2 text-lg animate-ping" style={{ animationDuration: '1.5s' }}>✨</div>
            <div className="absolute -right-3 -top-1 text-sm animate-ping" style={{ animationDuration: '2s', animationDelay: '0.3s' }}>⭐</div>
            <div className="absolute -right-1 -bottom-2 text-xs animate-ping" style={{ animationDuration: '1.8s', animationDelay: '0.6s' }}>✨</div>
          </>
        )}

        {/* Main character */}
        <div
          className={`w-24 h-24 rounded-full bg-gradient-to-br ${config.bgColor} flex items-center justify-center shadow-2xl relative overflow-hidden ${getCharacterStyle()}`}
          style={{ animation: mood === 'excited' ? 'wiggle 0.5s ease-in-out infinite' : undefined }}
        >
          {/* Inner glow */}
          <div className="absolute inset-2 rounded-full bg-white/20" />

          {/* Face */}
          <div className="relative flex flex-col items-center justify-center">
            {/* Ears (fox) */}
            <div className="absolute -top-3 left-2 w-5 h-8 bg-gradient-to-b from-orange-400 to-orange-500 rounded-t-full transform -rotate-12" />
            <div className="absolute -top-3 right-2 w-5 h-8 bg-gradient-to-b from-orange-400 to-orange-500 rounded-t-full transform rotate-12" />

            {/* Eyes */}
            <div className="flex gap-4 mt-2">
              <div className="text-2xl font-bold text-white drop-shadow-md">{config.eyes}</div>
              <div className="text-2xl font-bold text-white drop-shadow-md">{config.eyes}</div>
            </div>

            {/* Nose */}
            <div className="w-2 h-2 rounded-full bg-gray-800 mt-1" />

            {/* Mouth */}
            <div className="text-lg mt-0.5 text-white font-bold">{config.mouth}</div>
          </div>
        </div>

        {/* Name tag */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 bg-white rounded-full px-3 py-1 shadow-md border-2 border-yellow-300">
          <span className="text-xs font-black text-orange-500">{CHARACTER_NAME}</span>
        </div>
      </div>

      {/* Speech bubble */}
      {speechBubble && (
        <div
          ref={speechRef}
          className={`mt-6 relative bg-white rounded-2xl shadow-xl px-5 py-4 max-w-xs border-3 border-yellow-300 transition-all duration-300 ${entryAnimation ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}
        >
          {/* Bubble tail */}
          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-6 h-6 bg-white border-t-3 border-l-3 border-yellow-300 rotate-45" />

          {/* Message */}
          <p className="text-base font-semibold text-gray-700 text-center leading-relaxed relative z-10">
            {message}
          </p>

          {/* Helper badge */}
          <div className="absolute -right-2 -top-2 bg-yellow-400 rounded-full px-2 py-0.5 text-xs font-black text-white shadow-md">
            ?
          </div>
        </div>
      )}
    </div>
  );
}

// Smaller inline version for headers
export function MiniCharacter({ mood = 'happy' }: { mood?: CharacterMood }) {
  const config = MOOD_CONFIG[mood];
  return (
    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${config.bgColor} flex items-center justify-center shadow-md`}>
      <span className="text-lg">
        {mood === 'happy' || mood === 'cheerful' ? '🦊' : mood === 'sad' ? '🥺' : mood === 'proud' ? '🌟' : '🦊'}
      </span>
    </div>
  );
}
