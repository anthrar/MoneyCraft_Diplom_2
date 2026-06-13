import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, Dream } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { ArrowLeft, Plus, X, Star } from 'lucide-react';

type DreamsPageProps = { onBack: () => void };

const DREAM_EMOJIS = ['🚲', '🎮', '📱', '🎸', '⚽', '🎨', '📚', '🐶', '🌍', '🎠', '🦄', '🏄', '🎪', '🚀', '🎯'];

export default function DreamsPage({ onBack }: DreamsPageProps) {
  const { kidProfile } = useAuth();
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newTarget, setNewTarget] = useState(100);
  const [newEmoji, setNewEmoji] = useState('🚲');
  const [contributing, setContributing] = useState<string | null>(null);
  const [contributeAmt, setContributeAmt] = useState(10);
  const [helperMsg, setHelperMsg] = useState('Добро пожаловать в твою копилку мечты! Здесь ты можешь копить на всё, что пожелаешь!');
  const [helperMood, setHelperMood] = useState<'happy' | 'excited' | 'proud' | 'thinking' | 'love'>('happy');

  useEffect(() => {
    if (!kidProfile) return;
    Promise.all([
      supabase.from('dreams').select('*').eq('kid_id', kidProfile.id).order('created_at', { ascending: false }),
      supabase.from('wallets').select('balance').eq('kid_id', kidProfile.id).maybeSingle(),
    ]).then(([dreamsRes, walletRes]) => {
      if (dreamsRes.data) setDreams(dreamsRes.data);
      if (walletRes.data) setBalance(walletRes.data.balance);
      setLoading(false);
    });
  }, [kidProfile]);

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
      setHelperMsg(`Ура! Мечта "${newTitle}" добавлена! Теперь копи монетки и она исполнится!`);
      setHelperMood('excited');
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

  async function deleteDream(id: string) {
    await supabase.from('dreams').delete().eq('id', id);
    setDreams(prev => prev.filter(d => d.id !== id));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-300 via-rose-200 to-fuchsia-300 p-4">
      <header className="flex items-center gap-3 mb-5 pt-2">
        <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h1 className="text-2xl font-black text-gray-800">Копилка мечты</h1>
        <span className="text-2xl ml-1">🌠</span>
      </header>

      <CharacterAvatar message={helperMsg} mood={helperMood} />

      {/* Balance pill */}
      <div className="bg-white rounded-2xl shadow-md px-4 py-3 mb-4 inline-flex items-center gap-2">
        <span className="text-xl">🪙</span>
        <span className="font-black text-gray-800">{balance} монет доступно</span>
      </div>

      {/* Add dream button */}
      <button
        onClick={() => setShowForm(true)}
        className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-2xl py-4 font-black text-lg shadow-lg flex items-center justify-center gap-2 mb-5 active:scale-95 transition-transform"
      >
        <Plus size={22} /> Добавить мечту
      </button>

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
                <label className="text-sm font-bold text-gray-600 block mb-1">Сколько монет нужно?</label>
                <input type="number" value={newTarget} onChange={e => setNewTarget(Number(e.target.value))} min={1} className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-pink-400 focus:outline-none" />
              </div>
              <button onClick={addDream} className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl py-3 font-black text-base shadow-md active:scale-95 transition-transform">
                Добавить! 🌠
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
              return (
                <>
                  <div className="text-center mb-4">
                    <div className="text-5xl mb-2">{dream.image_url}</div>
                    <h3 className="text-xl font-black text-gray-800">{dream.title}</h3>
                    <p className="text-sm text-gray-500">Доступно: {balance} монет</p>
                  </div>
                  <div className="mb-4">
                    <label className="text-sm font-bold text-gray-600 block mb-2">Сколько положить?</label>
                    <input type="number" value={contributeAmt} onChange={e => setContributeAmt(Number(e.target.value))} min={1} max={balance}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-center text-xl font-black focus:border-pink-400 focus:outline-none" />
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

      {/* Dreams list */}
      {loading ? (
        <div className="text-center py-12 text-gray-500 font-semibold">Загружаем мечты...</div>
      ) : dreams.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-3xl shadow-md">
          <p className="text-5xl mb-3">🌠</p>
          <p className="text-lg font-black text-gray-700">Пока нет мечт!</p>
          <p className="text-gray-500 text-sm mt-1">Добавь свою первую мечту выше</p>
        </div>
      ) : (
        <div className="space-y-4">
          {dreams.map(dream => {
            const pct = Math.min(100, Math.round((dream.saved_amount / dream.target_amount) * 100));
            return (
              <div key={dream.id} className={`bg-white rounded-3xl shadow-lg p-5 relative overflow-hidden border-2 ${dream.is_achieved ? 'border-yellow-300' : 'border-transparent'}`}>
                {dream.is_achieved && (
                  <div className="absolute top-3 right-10 bg-yellow-400 text-white text-xs font-black px-2 py-1 rounded-full flex items-center gap-1">
                    <Star size={10} fill="white" /> Исполнилась!
                  </div>
                )}
                <button onClick={() => deleteDream(dream.id)} className="absolute top-3 right-3 w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center hover:bg-red-100 hover:text-red-500 transition-colors">
                  <X size={14} />
                </button>
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-14 h-14 bg-pink-100 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0">{dream.image_url}</div>
                  <div>
                    <h4 className="font-black text-gray-800 text-lg">{dream.title}</h4>
                    {dream.description && <p className="text-sm text-gray-500">{dream.description}</p>}
                  </div>
                </div>
                <div className="mb-2">
                  <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
                    <span>{dream.saved_amount} 🪙</span>
                    <span>{pct}%</span>
                    <span>{dream.target_amount} 🪙</span>
                  </div>
                  <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${dream.is_achieved ? 'bg-gradient-to-r from-yellow-400 to-orange-400' : 'bg-gradient-to-r from-pink-400 to-rose-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                {!dream.is_achieved && (
                  <button
                    onClick={() => { setContributing(dream.id); setContributeAmt(Math.min(10, balance)); }}
                    className="w-full mt-2 bg-gradient-to-r from-pink-400 to-rose-400 text-white rounded-xl py-2.5 font-black text-sm shadow-md active:scale-95 transition-transform"
                  >
                    Положить монеты 💰
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
