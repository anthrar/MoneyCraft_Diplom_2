import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { ArrowLeft } from 'lucide-react';

type Props = { onBack: () => void; onComplete: (coins: number) => void };

type Question = { a: number; b: number; op: '+' | '-' | '×'; answer: number };

function makeQuestion(level: number): Question {
  const ops: ('+' | '-' | '×')[] = level < 3 ? ['+', '-'] : ['+', '-', '×'];
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = Math.floor(Math.random() * (5 + level * 3)) + 1;
  let b = Math.floor(Math.random() * (5 + level * 2)) + 1;
  if (op === '-' && b > a) [a, b] = [b, a];
  if (op === '×') { a = Math.floor(Math.random() * 5) + 2; b = Math.floor(Math.random() * 5) + 2; }
  const answer = op === '+' ? a + b : op === '-' ? a - b : a * b;
  return { a, b, op, answer };
}

function makeChoices(correct: number): number[] {
  const choices = new Set([correct]);
  while (choices.size < 4) {
    const offset = Math.floor(Math.random() * 10) - 5;
    const val = correct + offset;
    if (val !== correct && val >= 0) choices.add(val);
  }
  return [...choices].sort(() => Math.random() - 0.5);
}

const TOTAL_QUESTIONS = 10;
const TIME_LIMIT = 15;

export default function MathGame({ onBack, onComplete }: Props) {
  const { kidProfile } = useAuth();
  const [qIdx, setQIdx] = useState(0);
  const [question, setQuestion] = useState<Question>(() => makeQuestion(1));
  const [choices, setChoices] = useState<number[]>(() => makeChoices(makeQuestion(1).answer));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [chosen, setChosen] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [coins, setCoins] = useState(0);
  const [helperMsg, setHelperMsg] = useState('Давай решим примеры! У тебя 15 секунд на каждый. Сосредоточься — ты справишься!');
  const [helperMood, setHelperMood] = useState<'happy' | 'excited' | 'proud' | 'thinking' | 'sad' | 'cheerful'>('cheerful');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const nextQuestion = useCallback((nextIdx: number) => {
    const q = makeQuestion(Math.floor(nextIdx / 3) + 1);
    setQuestion(q);
    setChoices(makeChoices(q.answer));
    setChosen(null);
    setTimeLeft(TIME_LIMIT);
  }, []);

  const handleFinish = useCallback(async (finalScore: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    const earned = Math.round((finalScore / TOTAL_QUESTIONS) * 10);
    setCoins(earned);
    setFinished(true);
    setHelperMsg(finalScore >= 8
      ? `Невероятно! ${finalScore} из ${TOTAL_QUESTIONS}! Ты математический гений! ${earned} монет твои!`
      : finalScore >= 5
        ? `Хорошо! ${finalScore} из ${TOTAL_QUESTIONS}! ${earned} монет заработано! Продолжай тренироваться!`
        : `${finalScore} из ${TOTAL_QUESTIONS}. Не сдавайся! Математика требует практики. Попробуй ещё!`
    );
    setHelperMood(finalScore >= 8 ? 'proud' : finalScore >= 5 ? 'excited' : 'happy');

    if (kidProfile) {
      const walletRes = await supabase.from('wallets').select('balance, total_earned').eq('kid_id', kidProfile.id).maybeSingle();
      if (walletRes.data) {
        await supabase.from('wallets').update({
          balance: walletRes.data.balance + earned,
          total_earned: walletRes.data.total_earned + earned,
        }).eq('kid_id', kidProfile.id);
      }
      await supabase.from('wallet_transactions').insert({ kid_id: kidProfile.id, amount: earned, reason: 'Игра Математика' });
      await supabase.from('game_scores').insert({ kid_id: kidProfile.id, game_name: 'math', score: finalScore, coins_earned: earned });
    }
  }, [kidProfile]);

  useEffect(() => {
    if (finished || chosen !== null) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          setHelperMsg('Ой, время вышло! Не переживай, следующий вопрос точно получится!');
          setHelperMood('sad');
          setChosen(-1);
          setTimeout(() => {
            const nextIdx = qIdx + 1;
            if (nextIdx >= TOTAL_QUESTIONS) handleFinish(score);
            else { setQIdx(nextIdx); nextQuestion(nextIdx); }
          }, 1200);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [qIdx, chosen, finished, score, handleFinish, nextQuestion]);

  function answer(val: number) {
    if (chosen !== null || finished) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setChosen(val);
    const correct = val === question.answer;
    const newScore = correct ? score + 1 : score;
    if (correct) {
      setHelperMsg('Правильно! Ты отлично считаешь! Так держать!');
      setHelperMood('excited');
    } else {
      setHelperMsg(`Не угадал... Ответ был ${question.answer}. Ничего, в следующий раз получится!`);
      setHelperMood('thinking');
    }
    if (correct) setScore(newScore);
    setTimeout(() => {
      const nextIdx = qIdx + 1;
      if (nextIdx >= TOTAL_QUESTIONS) handleFinish(newScore);
      else { setQIdx(nextIdx); nextQuestion(nextIdx); }
    }, 1200);
  }

  const timerPct = (timeLeft / TIME_LIMIT) * 100;
  const timerColor = timeLeft > 8 ? 'bg-green-400' : timeLeft > 4 ? 'bg-yellow-400' : 'bg-red-500';

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-300 to-yellow-400 p-4">
      <header className="flex items-center justify-between mb-4 pt-2">
        <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h1 className="text-xl font-black text-white drop-shadow">Математика 🧮</h1>
        <div className="bg-white rounded-xl px-3 py-2 shadow-md">
          <span className="font-black text-gray-700 text-sm">{qIdx + 1}/{TOTAL_QUESTIONS}</span>
        </div>
      </header>

      <CharacterAvatar message={helperMsg} mood={helperMood} />

      {/* Score */}
      <div className="bg-white/80 rounded-2xl px-4 py-2 mb-4 flex items-center justify-between">
        <span className="font-black text-gray-700">Счёт: {score}</span>
        <div className="flex gap-1">
          {Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i < score ? 'bg-green-500' : i < qIdx ? 'bg-red-400' : 'bg-gray-200'}`} />
          ))}
        </div>
      </div>

      {/* Timer */}
      <div className="bg-white/80 rounded-full h-3 mb-5 overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-1000 ${timerColor}`} style={{ width: `${timerPct}%` }} />
      </div>

      {/* Question */}
      <div className="bg-white rounded-3xl shadow-xl p-8 mb-6 text-center">
        <p className="text-6xl font-black text-gray-800">
          {question.a} {question.op} {question.b} = ?
        </p>
      </div>

      {/* Choices */}
      <div className="grid grid-cols-2 gap-3">
        {choices.map(ch => {
          let style = 'bg-white border-2 border-white';
          if (chosen !== null) {
            if (ch === question.answer) style = 'bg-green-400 border-2 border-green-300 text-white';
            else if (ch === chosen && chosen !== question.answer) style = 'bg-red-400 border-2 border-red-300 text-white';
            else style = 'bg-white/60 border-2 border-white/60 text-gray-400';
          }
          return (
            <button
              key={ch}
              onClick={() => answer(ch)}
              disabled={chosen !== null}
              className={`${style} rounded-2xl py-5 text-3xl font-black shadow-lg active:scale-95 transition-all duration-200`}
            >
              {ch}
            </button>
          );
        })}
      </div>

      {finished && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-sm w-full">
            <div className="text-6xl mb-3">{score >= 8 ? '🏆' : score >= 5 ? '🌟' : '📚'}</div>
            <h2 className="text-2xl font-black text-gray-800 mb-1">Игра окончена!</h2>
            <p className="text-gray-500 font-semibold mb-3">{score} из {TOTAL_QUESTIONS} правильных</p>
            <div className="bg-yellow-50 rounded-2xl p-4 mb-5">
              <p className="text-4xl font-black text-yellow-600">+{coins} 🪙</p>
              <p className="text-sm text-yellow-700 font-semibold">монет заработано!</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => { setQIdx(0); setScore(0); setFinished(false); nextQuestion(0); }} className="flex-1 bg-orange-500 text-white rounded-xl py-3 font-black active:scale-95 transition-transform">
                Ещё раз!
              </button>
              <button onClick={() => onComplete(coins)} className="flex-1 bg-green-500 text-white rounded-xl py-3 font-black active:scale-95 transition-transform">
                В меню
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
