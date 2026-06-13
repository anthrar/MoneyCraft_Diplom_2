import { useState, useEffect } from 'react';

type HelperMood = 'happy' | 'excited' | 'thinking' | 'sad' | 'proud';

type HelperProps = {
  message: string;
  mood?: HelperMood;
  autoHide?: number;
};

const moodFaces: Record<HelperMood, string> = {
  happy: '😊',
  excited: '🤩',
  thinking: '🤔',
  sad: '😢',
  proud: '🥳',
};

const moodColors: Record<HelperMood, string> = {
  happy: 'from-yellow-400 to-orange-400',
  excited: 'from-pink-400 to-red-400',
  thinking: 'from-blue-400 to-cyan-400',
  sad: 'from-blue-300 to-blue-500',
  proud: 'from-green-400 to-emerald-500',
};

export default function Helper({ message, mood = 'happy', autoHide }: HelperProps) {
  const [visible, setVisible] = useState(true);
  const [bounce, setBounce] = useState(false);

  useEffect(() => {
    setVisible(true);
    setBounce(true);
    const t = setTimeout(() => setBounce(false), 600);
    return () => clearTimeout(t);
  }, [message]);

  useEffect(() => {
    if (autoHide) {
      const t = setTimeout(() => setVisible(false), autoHide);
      return () => clearTimeout(t);
    }
  }, [autoHide, message]);

  if (!visible) return null;

  return (
    <div className="flex items-end gap-3 mb-6">
      <div
        className={`w-16 h-16 rounded-full bg-gradient-to-br ${moodColors[mood]} flex items-center justify-center text-3xl shadow-lg flex-shrink-0 transition-transform duration-300 ${bounce ? 'scale-125' : 'scale-100'}`}
        style={{ animation: bounce ? 'none' : 'float 3s ease-in-out infinite' }}
      >
        {moodFaces[mood]}
      </div>
      <div className="relative bg-white rounded-2xl rounded-bl-none shadow-md px-4 py-3 max-w-xs border-2 border-yellow-200">
        <p className="text-sm font-semibold text-gray-700 leading-relaxed">{message}</p>
        <div className="absolute -bottom-2 left-0 w-4 h-4 bg-white border-b-2 border-l-2 border-yellow-200 transform rotate-45 -translate-x-1" />
      </div>
    </div>
  );
}
