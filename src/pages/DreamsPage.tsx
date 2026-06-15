import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, Dream, WalletTransaction } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { ArrowLeft, Plus, X, Star, Search, CreditCard as Edit2, Trash2, TrendingUp, Clock, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';

type DreamsPageProps = { onBack: () => void };

const DREAM_EMOJIS = ['🚲', '🎮', '📱', '🎸', '⚽', '🎨', '📚', '🐶', '🌍', '🎠', '🦄', '🏄', '🎪', '🚀', '🎯', '🛹', '🎧', '🎁', '💎', '🏎️'];

// Price estimator - mock prices for common kids' wishes
const PRICE_ESTIMATES: Record<string, { min: number; max: number; category: string }> = {
  'велосипед': { min: 3000, max: 15000, category: 'Транспорт' },
  'самокат': { min: 2000, max: 8000, category: 'Транспорт' },
  'скейтборд': { min: 1500, max: 5000, category: 'Транспорт' },
  'ролики': { min: 2500, max: 7000, category: 'Транспорт' },
  'игрушка': { min: 200, max: 3000, category: 'Игрушки' },
  'lego': { min: 1000, max: 10000, category: 'Игрушки' },
  'лего': { min: 1000, max: 10000, category: 'Игрушки' },
  'конструктор': { min: 500, max: 5000, category: 'Игрушки' },
  'кукла': { min: 500, max: 3000, category: 'Игрушки' },
  'мяч': { min: 200, max: 1500, category: 'Спорт' },
  'игровая приставка': { min: 15000, max: 50000, category: 'Электроника' },
  'приставка': { min: 15000, max: 50000, category: 'Электроника' },
  'телефон': { min: 5000, max: 80000, category: 'Электроника' },
  'смартфон': { min: 8000, max: 100000, category: 'Электроника' },
  'планшет': { min: 10000, max: 60000, category: 'Электроника' },
  'наушники': { min: 1000, max: 15000, category: 'Электроника' },
  'книга': { min: 200, max: 1500, category: 'Книги' },
  'книги': { min: 300, max: 2000, category: 'Книги' },
  'комиксы': { min: 300, max: 2000, category: 'Книги' },
  'игра': { min: 1000, max: 5000, category: 'Игры' },
  'видеоигра': { min: 2000, max: 5000, category: 'Игры' },
  'гитара': { min: 3000, max: 15000, category: 'Музыка' },
  'инструмент': { min: 1000, max: 10000, category: 'Музыка' },
  'подарок': { min: 300, max: 3000, category: 'Подарки' },
  'поход': { min: 1000, max: 5000, category: 'Развлечения' },
  'зоопарк': { min: 500, max: 1500, category: 'Развлечения' },
  'парк': { min: 300, max: 1000, category: 'Развлечения' },
  'кино': { min: 300, max: 800, category: 'Развлечения' },
  'билеты': { min: 500, max: 3000, category: 'Развлечения' },
  'концерт': { min: 1000, max: 10000, category: 'Развлечения' },
  'сладости': { min: 100, max: 500, category: 'Еда' },
  'торт': { min: 300, max: 1500, category: 'Еда' },
  'мороженое': { min: 50, max: 300, category: 'Еда' },
  'пицца': { min: 300, max: 1000, category: 'Еда' },
  'одежда': { min: 500, max: 5000, category: 'Одежда' },
  'кроссовки': { min: 2000, max: 10000, category: 'Одежда' },
  'рюкзак': { min: 1000, max: 3000, category: 'Одежда' },
  'часы': { min: 500, max: 10000, category: 'Аксессуары' },
  'рюкзак школьный': { min: 1000, max: 2500, category: 'Школа' },
  'набор': { min: 500, max: 3000, category: 'Разное' },
};

function estimatePrice(query: string): { found: boolean; min: number; max: number; category: string; suggestions: string[] } {
  const q = query.toLowerCase().trim();
  let bestMatch: { key: string; data: typeof PRICE_ESTIMATES[string] } | null = null;

  // Try exact match first
  for (const [key, data] of Object.entries(PRICE_ESTIMATES)) {
    if (q.includes(key) || key.includes(q)) {
      if (!bestMatch || key.length > bestMatch.key.length) {
        bestMatch = { key, data };
      }
    }
  }

  if (bestMatch) {
    const suggestions = Object.keys(PRICE_ESTIMATES)
      .filter(k => PRICE_ESTIMATES[k].category === bestMatch!.data.category && k !== bestMatch!.key)
      .slice(0, 3);
    return { found: true, ...bestMatch.data, suggestions };
  }

  return { found: false, min: 0, max: 0, category: '', suggestions: [] };
}

function coinsToRubles(coins: number): number {
  return Math.round(coins * 10); // 1 coin = 10 rubles (simplified)
}

function rublesToCoins(rubles: number): number {
  return Math.ceil(rubles / 10);
}

export default function DreamsPage({ onBack }: DreamsPageProps) {
  const { kidProfile } = useAuth();
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showResearch, setShowResearch] = useState(false);
  const [researchQuery, setResearchQuery] = useState('');
  const [researchResult, setResearchResult] = useState<ReturnType<typeof estimatePrice> | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTarget, setNewTarget] = useState(100);
  const [newEmoji, setNewEmoji] = useState('🚲');
  const [editingDream, setEditingDream] = useState<Dream | null>(null);
  const [contributing, setContributing] = useState<string | null>(null);
  const [contributeAmt, setContributeAmt] = useState(10);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  const [withdrawAmt, setWithdrawAmt] = useState(10);
  const [expandedDream, setExpandedDream] = useState<string | null>(null);
  const [helperMsg, setHelperMsg] = useState('Добро пожаловать в твою копилку! Здесь ты можешь копить на свои мечты. Я помогу тебе узнать, сколько стоит то, что ты хочешь!');
  const [helperMood, setHelperMood] = useState<'happy' | 'excited' | 'proud' | 'thinking' | 'love' | 'surprised'>('happy');

  // Calculate earnings rate (coins per day) from transaction history
  const earningsRate = useMemo(() => {
    if (transactions.length < 2) return 0;
    const earnings = transactions.filter(t => t.amount > 0);
    if (earnings.length < 2) return 0;
    const firstDate = new Date(earnings[earnings.length - 1].created_at);
    const lastDate = new Date(earnings[0].created_at);
    const days = Math.max(1, Math.ceil((lastDate.getTime() - firstDate.getTime()) / (1000 * 60 * 60 * 24)));
    const totalEarned = earnings.reduce((sum, t) => sum + t.amount, 0);
    return totalEarned / days;
  }, [transactions]);

  useEffect(() => {
    if (!kidProfile) return;
    Promise.all([
      supabase.from('dreams').select('*').eq('kid_id', kidProfile.id).order('created_at', { ascending: false }),
      supabase.from('wallets').select('balance').eq('kid_id', kidProfile.id).maybeSingle(),
      supabase.from('wallet_transactions').select('*').eq('kid_id', kidProfile.id).order('created_at', { ascending: false }).limit(30),
    ]).then(([dreamsRes, walletRes, txRes]) => {
      if (dreamsRes.data) setDreams(dreamsRes.data);
      if (walletRes.data) setBalance(walletRes.data.balance);
      if (txRes.data) setTransactions(txRes.data);
      setLoading(false);
    });
  }, [kidProfile]);

  function handleResearch() {
    if (!researchQuery.trim()) return;
    const result = estimatePrice(researchQuery);
    setResearchResult(result);
    if (result.found) {
      setHelperMsg(`Я нашёл информацию! "${researchQuery}" обычно стоит от ${result.min}₽ до ${result.max}₽. Это примерно ${rublesToCoins(result.min)}-${rublesToCoins(result.max)} монет!`);
      setHelperMood('surprised');
    } else {
      setHelperMsg(`Хм, я не нашёл точную цену для "${researchQuery}". Попробуй описать по-другому или укажи примерную сумму сам!`);
      setHelperMood('thinking');
    }
  }

  function useResearchAsDream() {
    if (!researchResult?.found) return;
    const avgCoins = rublesToCoins(Math.round((researchResult.min + researchResult.max) / 2));
    setNewTarget(avgCoins);
    setNewTitle(researchQuery);
    setShowResearch(false);
    setShowForm(true);
    setResearchQuery('');
    setResearchResult(null);
    setHelperMsg(`Отлично! Я добавил примерную цену. Можешь изменить её, если хочешь!`);
    setHelperMood('excited');
  }

  async function addDream() {
    if (!kidProfile || !newTitle.trim()) return;
    const { data, error } = await supabase.from('dreams').insert({
      kid_id: kidProfile.id,
      title: newTitle,
      description: newDesc,
      image_url: newEmoji,
      target_amount: newTarget,
    }).select().single();
    if (!error && data) {
      setDreams(prev => [data, ...prev]);
      setShowForm(false);
      setNewTitle('');
      setNewDesc('');
      setNewTarget(100);
      setHelperMsg(`Ура! Мечта "${newTitle}" добавлена! Теперь копи монетки — ${newTarget} монет и она исполнится!`);
      setHelperMood('excited');
    }
  }

  async function updateDream(dream: Dream, updates: Partial<Dream>) {
    const { error } = await supabase.from('dreams').update(updates).eq('id', dream.id);
    if (!error) {
      setDreams(prev => prev.map(d => d.id === dream.id ? { ...d, ...updates } : d));
      setEditingDream(null);
      setHelperMsg(`Мечта обновлена! Теперь ${updates.target_amount || dream.target_amount} монет до цели!`);
      setHelperMood('happy');
    }
  }

  async function contribute(dream: Dream) {
    if (!kidProfile || contributeAmt <= 0 || contributeAmt > balance) {
      setHelperMsg('Ой-ой, не хватает монеток! Давай сыграем в игры и заработаем больше?');
      setHelperMood('thinking');
      return;
    }
    const remaining = dream.target_amount - dream.saved_amount;
    const actual = Math.min(contributeAmt, remaining);
    const newSaved = dream.saved_amount + actual;
    const achieved = newSaved >= dream.target_amount;

    await Promise.all([
      supabase.from('dreams').update({ saved_amount: newSaved, is_achieved: achieved }).eq('id', dream.id),
      supabase.from('wallets').update({ balance: balance - actual }).eq('kid_id', kidProfile.id),
      supabase.from('wallet_transactions').insert({ kid_id: kidProfile.id, amount: -actual, reason: `Копилка: ${dream.title}` }),
    ]);

    setBalance(prev => prev - actual);
    setDreams(prev => prev.map(d => d.id === dream.id ? { ...d, saved_amount: newSaved, is_achieved: achieved } : d));
    setContributing(null);

    if (achieved) {
      setHelperMsg(`УРА-А-А! Мечта "${dream.title}" исполнилась! Ты настоящий молодец! Я так горжусь тобой!`);
      setHelperMood('proud');
    } else {
      setHelperMsg(`Классно! ${actual} монет теперь в копилке! Ещё чуть-чуть и мечта сбудется!`);
      setHelperMood('excited');
    }
  }

  async function withdraw(dream: Dream) {
    if (!kidProfile || withdrawAmt <= 0 || withdrawAmt > dream.saved_amount) {
      setHelperMsg('Нельзя забрать больше, чем в копилке!');
      setHelperMood('thinking');
      return;
    }

    const newSaved = dream.saved_amount - withdrawAmt;

    await Promise.all([
      supabase.from('dreams').update({ saved_amount: newSaved, is_achieved: false }).eq('id', dream.id),
      supabase.from('wallets').update({ balance: balance + withdrawAmt }).eq('kid_id', kidProfile.id),
      supabase.from('wallet_transactions').insert({ kid_id: kidProfile.id, amount: withdrawAmt, reason: `Возврат из копилки: ${dream.title}` }),
    ]);

    setBalance(prev => prev + withdrawAmt);
    setDreams(prev => prev.map(d => d.id === dream.id ? { ...d, saved_amount: newSaved, is_achieved: false } : d));
    setWithdrawing(null);
    setHelperMsg(`${withdrawAmt} монет возвращены в кошелёк. Но не сдавайся — продолжай копить!`);
    setHelperMood('happy');
  }

  async function deleteDream(id: string) {
    const dream = dreams.find(d => d.id === id);
    if (dream && dream.saved_amount > 0) {
      await supabase.from('wallets').update({ balance: balance + dream.saved_amount }).eq('kid_id', kidProfile!.id);
      await supabase.from('wallet_transactions').insert({ kid_id: kidProfile!.id, amount: dream.saved_amount, reason: `Удаление копилки: ${dream.title}` });
      setBalance(prev => prev + dream.saved_amount);
    }
    await supabase.from('dreams').delete().eq('id', id);
    setDreams(prev => prev.filter(d => d.id !== id));
    setHelperMsg('Мечта удалена. Если там были монетки, они вернулись в кошелёк!');
    setHelperMood('happy');
  }

  function predictDays(dream: Dream): number | null {
    if (earningsRate === 0) return null;
    const remaining = dream.target_amount - dream.saved_amount;
    if (remaining <= 0) return 0;
    return Math.ceil(remaining / earningsRate);
  }

  function canBuyNow(dream: Dream): boolean {
    const remainder = dream.target_amount - dream.saved_amount;
    const coinsFromWallet = Math.min(balance, remainder);
    return dream.saved_amount + coinsFromWallet >= dream.target_amount;
  }

  async function completeNow(dream: Dream) {
    if (!kidProfile || !canBuyNow(dream)) return;
    const remainder = dream.target_amount - dream.saved_amount;
    const fromWallet = Math.min(balance, remainder);

    await Promise.all([
      supabase.from('dreams').update({ saved_amount: dream.target_amount, is_achieved: true }).eq('id', dream.id),
      supabase.from('wallets').update({ balance: balance - fromWallet }).eq('kid_id', kidProfile.id),
      supabase.from('wallet_transactions').insert({ kid_id: kidProfile.id, amount: -fromWallet, reason: `Исполнение мечты: ${dream.title}` }),
    ]);

    setBalance(prev => prev - fromWallet);
    setDreams(prev => prev.map(d => d.id === dream.id ? { ...d, saved_amount: dream.target_amount, is_achieved: true } : d));
    setHelperMsg(`УРА! Мечта "${dream.title}" исполнилась! Ты использовал ${fromWallet} монет из кошелька!`);
    setHelperMood('proud');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-300 via-rose-200 to-fuchsia-300 p-4 pb-24">
      <header className="flex items-center gap-3 mb-5 pt-2">
        <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-black text-gray-800">Копилка мечты</h1>
        </div>
        <span className="text-2xl">🌠</span>
      </header>

      <CharacterAvatar message={helperMsg} mood={helperMood} />

      {/* Balance pill */}
      <div className="bg-white rounded-2xl shadow-md px-4 py-3 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🪙</span>
          <span className="font-black text-gray-800">{balance} монет</span>
        </div>
        {earningsRate > 0 && (
          <div className="text-xs text-gray-500 flex items-center gap-1">
            <TrendingUp size={12} /> ~{earningsRate.toFixed(1)}/день
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => { setShowResearch(true); setResearchQuery(''); setResearchResult(null); }}
          className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl py-4 font-black shadow-lg flex flex-col items-center gap-1 active:scale-95 transition-transform"
        >
          <Search size={22} />
          <span className="text-sm">Узнать цену</span>
        </button>
        <button
          onClick={() => setShowForm(true)}
          className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-2xl py-4 font-black shadow-lg flex flex-col items-center gap-1 active:scale-95 transition-transform"
        >
          <Plus size={22} />
          <span className="text-sm">Новая мечта</span>
        </button>
      </div>

      {/* Research modal */}
      {showResearch && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-gray-800">Узнать цену</h3>
              <button onClick={() => setShowResearch(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <X size={16} />
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-4">Напиши, что хочешь купить, и я скажу примерную цену!</p>
            <div className="flex gap-2 mb-4">
              <input
                value={researchQuery}
                onChange={e => setResearchQuery(e.target.value)}
                placeholder="Например: велосипед"
                className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-blue-400 focus:outline-none"
                onKeyDown={e => e.key === 'Enter' && handleResearch()}
              />
              <button onClick={handleResearch} className="bg-blue-500 text-white rounded-xl px-4 font-black active:scale-95 transition-transform">
                <Search size={20} />
              </button>
            </div>

            {researchResult && (
              <div className="bg-gray-50 rounded-2xl p-4">
                {researchResult.found ? (
                  <>
                    <div className="text-center mb-3">
                      <div className="text-3xl mb-2">💰</div>
                      <p className="font-black text-lg text-gray-800">{researchQuery}</p>
                      <p className="text-sm text-gray-500">{researchResult.category}</p>
                    </div>
                    <div className="bg-white rounded-xl p-4 mb-3">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-xs text-gray-500">Примерно</p>
                          <p className="font-black text-xl text-green-600">{researchResult.min}₽ - {researchResult.max}₽</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">В монетах</p>
                          <p className="font-black text-xl text-pink-600">{rublesToCoins(researchResult.min)} - {rublesToCoins(researchResult.max)}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setShowResearch(false)} className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-2 font-bold">Закрыть</button>
                      <button onClick={useResearchAsDream} className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl py-2 font-black shadow-md active:scale-95 transition-transform">
                        Создать цель!
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 mb-3">Не нашёл точную цену для "{researchQuery}"</p>
                    <p className="text-sm text-gray-400">Попробуй описать по-другому или создай цель с любой суммой!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add dream form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white rounded-t-3xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-gray-800">Новая мечта</h3>
              <button onClick={() => setShowForm(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-1">О чём мечтаешь?</label>
                <input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Например: Велосипед" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-pink-400 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-1">Описание (необязательно)</label>
                <input value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Расскажи подробнее..." className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-pink-400 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-2">Выбери иконку</label>
                <div className="grid grid-cols-5 gap-2">
                  {DREAM_EMOJIS.map(e => (
                    <button key={e} type="button" onClick={() => setNewEmoji(e)}
                      className={`text-2xl h-11 rounded-xl transition-all ${newEmoji === e ? 'bg-pink-100 border-2 border-pink-400 scale-110' : 'bg-gray-100 border-2 border-transparent'}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-1">Сколько монет нужно? (≈{coinsToRubles(newTarget)}₽)</label>
                <input type="number" value={newTarget} onChange={e => setNewTarget(Number(e.target.value))} min={1} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-pink-400 focus:outline-none" />
              </div>
              <button onClick={addDream} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl py-3 font-black text-base shadow-md active:scale-95 transition-transform">
                Добавить! 🌠
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit dream modal */}
      {editingDream && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-black text-gray-800">Изменить мечту</h3>
              <button onClick={() => setEditingDream(null)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <X size={16} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-1">Название</label>
                <input value={editingDream.title} onChange={e => setEditingDream({ ...editingDream, title: e.target.value })} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-pink-400 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-1">Описание</label>
                <input value={editingDream.description || ''} onChange={e => setEditingDream({ ...editingDream, description: e.target.value })} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-pink-400 focus:outline-none" />
              </div>
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-2">Иконка</label>
                <div className="grid grid-cols-5 gap-2">
                  {DREAM_EMOJIS.map(e => (
                    <button key={e} type="button" onClick={() => setEditingDream({ ...editingDream, image_url: e })}
                      className={`text-2xl h-11 rounded-xl transition-all ${editingDream.image_url === e ? 'bg-pink-100 border-2 border-pink-400 scale-110' : 'bg-gray-100 border-2 border-transparent'}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-bold text-gray-600 block mb-1">Цель (монет)</label>
                <input type="number" value={editingDream.target_amount} onChange={e => setEditingDream({ ...editingDream, target_amount: Number(e.target.value) })} min={editingDream.saved_amount} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-pink-400 focus:outline-none" />
              </div>
              <button onClick={() => updateDream(editingDream, { ...editingDream })} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl py-3 font-black text-base shadow-md active:scale-95 transition-transform">
                Сохранить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contribute modal */}
      {contributing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl">
            {(() => {
              const dream = dreams.find(d => d.id === contributing)!;
              const remaining = dream.target_amount - dream.saved_amount;
              return (
                <>
                  <div className="text-center mb-4">
                    <div className="text-5xl mb-2">{dream.image_url}</div>
                    <h3 className="text-xl font-black text-gray-800">{dream.title}</h3>
                    <p className="text-sm text-gray-500">Доступно: {balance} монет</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3 mb-4 text-center">
                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <p className="text-gray-500">Накоплено</p>
                        <p className="font-black text-green-600">{dream.saved_amount}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Осталось</p>
                        <p className="font-black text-orange-600">{remaining}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Цель</p>
                        <p className="font-black text-gray-800">{dream.target_amount}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="text-sm font-bold text-gray-600 block mb-2">Сколько положить?</label>
                    <input type="number" value={contributeAmt} onChange={e => setContributeAmt(Number(e.target.value))} min={1} max={Math.min(balance, remaining)}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-xl font-black focus:border-pink-400 focus:outline-none" />
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => setContributeAmt(Math.min(5, balance, remaining))} className="flex-1 bg-gray-100 rounded-lg py-2 text-sm font-bold">5</button>
                      <button onClick={() => setContributeAmt(Math.min(10, balance, remaining))} className="flex-1 bg-gray-100 rounded-lg py-2 text-sm font-bold">10</button>
                      <button onClick={() => setContributeAmt(Math.min(25, balance, remaining))} className="flex-1 bg-gray-100 rounded-lg py-2 text-sm font-bold">25</button>
                      <button onClick={() => setContributeAmt(Math.min(balance, remaining))} className="flex-1 bg-pink-100 rounded-lg py-2 text-sm font-bold text-pink-600">Всё</button>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setContributing(null)} className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-3 font-bold">Отмена</button>
                    <button onClick={() => contribute(dream)} className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl py-3 font-black shadow-md active:scale-95 transition-transform">
                      Положить! 💰
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Withdraw modal */}
      {withdrawing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl">
            {(() => {
              const dream = dreams.find(d => d.id === withdrawing)!;
              return (
                <>
                  <div className="text-center mb-4">
                    <div className="text-5xl mb-2">{dream.image_url}</div>
                    <h3 className="text-xl font-black text-gray-800">{dream.title}</h3>
                    <p className="text-sm text-gray-500">В копилке: {dream.saved_amount} монет</p>
                  </div>
                  <div className="bg-yellow-50 rounded-xl p-3 mb-4 flex items-start gap-2">
                    <AlertCircle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-yellow-700">Монеты вернутся в кошелёк, но цель отодвинется. Ты сможешь добавить их снова позже!</p>
                  </div>
                  <div className="mb-4">
                    <label className="text-sm font-bold text-gray-600 block mb-2">Сколько забрать?</label>
                    <input type="number" value={withdrawAmt} onChange={e => setWithdrawAmt(Number(e.target.value))} min={1} max={dream.saved_amount}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-xl font-black focus:border-pink-400 focus:outline-none" />
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => setWithdrawAmt(Math.min(10, dream.saved_amount))} className="flex-1 bg-gray-100 rounded-lg py-2 text-sm font-bold">10</button>
                      <button onClick={() => setWithdrawAmt(Math.min(Math.floor(dream.saved_amount / 2), dream.saved_amount))} className="flex-1 bg-gray-100 rounded-lg py-2 text-sm font-bold">Половину</button>
                      <button onClick={() => setWithdrawAmt(dream.saved_amount)} className="flex-1 bg-yellow-100 rounded-lg py-2 text-sm font-bold text-yellow-600">Всё</button>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setWithdrawing(null)} className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-3 font-bold">Отмена</button>
                    <button onClick={() => withdraw(dream)} className="flex-1 bg-yellow-500 text-white rounded-xl py-3 font-black shadow-md active:scale-95 transition-transform">
                      Забрать
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Dreams list */}
      {loading ? (
        <div className="text-center py-12 text-gray-500 font-semibold">Загружаем мечты...</div>
      ) : dreams.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl shadow-md">
          <p className="text-5xl mb-3">🌠</p>
          <p className="text-lg font-black text-gray-700">Пока нет мечт!</p>
          <p className="text-gray-500 text-sm mt-1">Добавь свою первую мечту или узнай цену желаемого!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {dreams.map(dream => {
            const pct = Math.min(100, Math.round((dream.saved_amount / dream.target_amount) * 100));
            const daysLeft = predictDays(dream);
            const canComplete = canBuyNow(dream);
            const isExpanded = expandedDream === dream.id;

            return (
              <div key={dream.id} className={`bg-white rounded-3xl shadow-lg p-5 relative overflow-hidden border-2 ${dream.is_achieved ? 'border-yellow-400' : canComplete ? 'border-green-300' : 'border-transparent'}`}>
                {/* Status badge */}
                {dream.is_achieved && (
                  <div className="absolute top-3 left-3 bg-yellow-400 text-white text-xs font-black px-2 py-1 rounded-full flex items-center gap-1">
                    <Star size={10} fill="white" /> Исполнилось!
                  </div>
                )}
                {canComplete && !dream.is_achieved && (
                  <div className="absolute top-3 left-3 bg-green-500 text-white text-xs font-black px-2 py-1 rounded-full">
                    Можно исполнить!
                  </div>
                )}

                {/* Action buttons */}
                <div className="absolute top-3 right-3 flex gap-1">
                  {!dream.is_achieved && (
                    <button onClick={() => setEditingDream(dream)} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center hover:bg-blue-100 hover:text-blue-500 transition-colors">
                      <Edit2 size={12} />
                    </button>
                  )}
                  <button onClick={() => deleteDream(dream.id)} className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center hover:bg-red-100 hover:text-red-500 transition-colors">
                    <X size={14} />
                  </button>
                </div>

                {/* Main content */}
                <div className="flex items-center gap-4 mb-3 mt-6">
                  <div className="w-14 h-14 bg-pink-100 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">{dream.image_url}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-gray-800 text-lg truncate">{dream.title}</h4>
                    {dream.description && <p className="text-sm text-gray-500 truncate">{dream.description}</p>}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
                    <span>{dream.saved_amount}</span>
                    <span className={!dream.is_achieved ? 'text-pink-600' : 'text-yellow-600'}>{pct}%</span>
                    <span>{dream.target_amount}</span>
                  </div>
                  <div className="h-5 bg-gray-100 rounded-full overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${dream.is_achieved ? 'bg-gradient-to-r from-yellow-400 to-orange-400' : canComplete ? 'bg-gradient-to-r from-green-400 to-emerald-500' : 'bg-gradient-to-r from-pink-400 to-rose-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                    {pct > 5 && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-black text-white drop-shadow-sm">{dream.saved_amount}/{dream.target_amount} 🪙</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Time prediction */}
                {!dream.is_achieved && daysLeft !== null && daysLeft > 0 && earningsRate > 0 && (
                  <div className="bg-blue-50 rounded-xl px-3 py-2 mb-3 flex items-center gap-2">
                    <Clock size={14} className="text-blue-500" />
                    <span className="text-xs text-blue-700 font-semibold">Примерно {daysLeft} дней до цели (по текущей скорости)</span>
                  </div>
                )}

                {/* Can buy now alert */}
                {canComplete && !dream.is_achieved && (
                  <button
                    onClick={() => completeNow(dream)}
                    className="w-full mb-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl py-3 font-black shadow-md active:scale-95 transition-transform"
                  >
                    Исполнить сейчас! (добавить {dream.target_amount - dream.saved_amount} монет)
                  </button>
                )}

                {/* Action buttons */}
                {!dream.is_achieved && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setContributing(dream.id); setContributeAmt(Math.min(10, balance)); }}
                      className="flex-1 bg-gradient-to-r from-pink-400 to-rose-400 text-white rounded-xl py-2.5 font-black text-sm shadow-md active:scale-95 transition-transform"
                    >
                      Положить 💰
                    </button>
                    {dream.saved_amount > 0 && (
                      <button
                        onClick={() => { setWithdrawing(dream.id); setWithdrawAmt(Math.min(10, dream.saved_amount)); }}
                        className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-2.5 font-bold text-sm hover:bg-gray-200 transition-colors"
                      >
                        Забрать
                      </button>
                    )}
                  </div>
                )}

                {/* Expand/collapse for details */}
                <button onClick={() => setExpandedDream(isExpanded ? null : dream.id)} className="w-full flex items-center justify-center text-gray-400 text-xs mt-2 gap-1">
                  {isExpanded ? 'Скрыть детали' : 'Подробнее'} {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>

                {isExpanded && false && (
                  <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-600">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <p className="text-xs text-gray-400">Создано</p>
                        <p className="font-semibold">{new Date(dream.created_at).toLocaleDateString('ru-RU')}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">Эквивалент</p>
                        <p className="font-semibold">≈{coinsToRubles(dream.saved_amount)}₽ / {coinsToRubles(dream.target_amount)}₽</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
