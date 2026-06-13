import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, WalletTransaction, IncomeExpenseRecord } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { ArrowLeft, TrendingUp, ArrowUpCircle, ArrowDownCircle, Plus, X } from 'lucide-react';

type WalletPageProps = { onBack: () => void };
type TabType = 'wallet' | 'records';

export default function WalletPage({ onBack }: WalletPageProps) {
  const { kidProfile } = useAuth();
  const [balance, setBalance] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [records, setRecords] = useState<IncomeExpenseRecord[]>([]);
  const [tab, setTab] = useState<TabType>('wallet');
  const [loading, setLoading] = useState(true);
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('0');
  const [newCategory, setNewCategory] = useState('income');
  const [helperMsg, setHelperMsg] = useState('');
  const [helperMood, setHelperMood] = useState<'happy' | 'excited' | 'proud' | 'cheerful'>('happy');

  useEffect(() => {
    if (!kidProfile) return;
    Promise.all([
      supabase.from('wallets').select('*').eq('kid_id', kidProfile.id).maybeSingle(),
      supabase.from('wallet_transactions').select('*').eq('kid_id', kidProfile.id).order('created_at', { ascending: false }).limit(20),
      supabase.from('income_expense_records').select('*').eq('kid_id', kidProfile.id).order('date', { ascending: false }).limit(30),
    ]).then(([walletRes, txRes, recordsRes]) => {
      if (walletRes.data) {
        setBalance(walletRes.data.balance);
        setTotalEarned(walletRes.data.total_earned);
        if (walletRes.data.balance >= 100) {
          setHelperMsg(`Вау! У тебя ${walletRes.data.balance} монет! Ты настоящий богач! Продолжай в том же духе!`);
          setHelperMood('excited');
        } else if (walletRes.data.balance >= 50) {
          setHelperMsg(`Неплохо! ${walletRes.data.balance} монет — это уже кое-что! Сыграй ещё, чтобы заработать больше!`);
          setHelperMood('cheerful');
        } else {
          setHelperMsg(`У тебя ${walletRes.data.balance} монет. Не волнуйся, я помогу тебе заработать больше!`);
          setHelperMood('happy');
        }
      }
      if (txRes.data) setTransactions(txRes.data);
      if (recordsRes.data) setRecords(recordsRes.data);
      setLoading(false);
    });
  }, [kidProfile]);

  async function addRecord() {
    if (!kidProfile || !newDesc.trim() || !newAmount) return;
    const amount = parseInt(newAmount);
    if (amount === 0) return;

    const { data, error } = await supabase
      .from('income_expense_records')
      .insert({
        kid_id: kidProfile.id,
        amount: newCategory === 'income' ? amount : -amount,
        description: newDesc,
        category: newCategory,
        date: new Date().toISOString().split('T')[0],
      })
      .select()
      .single();

    if (!error && data) {
      setRecords([data, ...records]);
      setNewDesc('');
      setNewAmount('0');
      setShowAddRecord(false);
      setHelperMsg(`Запись добавлена! Ты молодец, что следишь за своими деньгами!`);
      setHelperMood('happy');
    }
  }

  function formatDate(str: string) {
    return new Date(str).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-300 via-orange-200 to-amber-300 p-4">
      {/* Header */}
      <header className="flex items-center gap-3 mb-5 pt-2">
        <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h1 className="text-2xl font-black text-gray-800">Мой Кошелёк</h1>
        <span className="text-2xl ml-1">💰</span>
      </header>

      {!loading && <CharacterAvatar message={helperMsg} mood={helperMood} />}

      {/* Balance card */}
      <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl shadow-xl p-6 mb-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        <div className="relative z-10">
          <p className="text-white/80 font-bold text-sm uppercase tracking-wide mb-1">Текущий баланс</p>
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="text-5xl">🪙</span>
            <span className="text-6xl font-black text-white">{balance}</span>
          </div>
          <p className="text-white/70 text-sm font-semibold">монет</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-white rounded-2xl shadow-md p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <TrendingUp size={20} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold">Всего заработано</p>
            <p className="text-xl font-black text-gray-800">{totalEarned} 🪙</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-md p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <span className="text-xl">📊</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold">Операций</p>
            <p className="text-xl font-black text-gray-800">{transactions.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-gray-100 rounded-2xl p-1 mb-4 flex gap-1">
        <button
          onClick={() => setTab('wallet')}
          className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all ${tab === 'wallet' ? 'bg-white text-blue-600 shadow' : 'text-gray-500'}`}
        >
          Кошелёк
        </button>
        <button
          onClick={() => setTab('records')}
          className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all ${tab === 'records' ? 'bg-white text-blue-600 shadow' : 'text-gray-500'}`}
        >
          Учёт
        </button>
      </div>

      {tab === 'wallet' ? (
        <div className="bg-white rounded-3xl shadow-lg p-4">
          <h3 className="font-black text-gray-800 text-lg mb-3 flex items-center gap-2">
            📋 История операций
          </h3>
          {loading ? (
            <div className="text-center py-8 text-gray-400 font-semibold">Загружаем...</div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-4xl mb-2">🪙</p>
              <p className="text-gray-500 font-semibold">Пока нет операций</p>
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${tx.amount > 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                    {tx.amount > 0
                      ? <ArrowUpCircle size={18} className="text-green-600" />
                      : <ArrowDownCircle size={18} className="text-red-500" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-700 truncate">{tx.reason}</p>
                    <p className="text-xs text-gray-400">{formatDate(tx.created_at)}</p>
                  </div>
                  <span className={`font-black text-base flex-shrink-0 ${tx.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount} 🪙
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <button
            onClick={() => setShowAddRecord(true)}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-2xl py-3 font-black flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
          >
            <Plus size={20} /> Добавить запись
          </button>

          {showAddRecord && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
              <div className="bg-white rounded-t-3xl w-full max-w-md p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-black text-gray-800">Новая запись</h3>
                  <button onClick={() => setShowAddRecord(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-bold text-gray-600 block mb-1">Тип</label>
                    <select
                      value={newCategory}
                      onChange={e => setNewCategory(e.target.value)}
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-2 font-semibold focus:border-blue-400 focus:outline-none"
                    >
                      <option value="income">Доход</option>
                      <option value="expense">Расход</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-gray-600 block mb-1">Сумма</label>
                    <input
                      type="number"
                      value={newAmount}
                      onChange={e => setNewAmount(e.target.value)}
                      min={1}
                      placeholder="0"
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-blue-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-gray-600 block mb-1">Описание</label>
                    <input
                      type="text"
                      value={newDesc}
                      onChange={e => setNewDesc(e.target.value)}
                      placeholder="Что это?"
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 font-semibold focus:border-blue-400 focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={addRecord}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl py-3 font-black text-base shadow-md active:scale-95 transition-transform"
                  >
                    Добавить
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-3xl shadow-lg p-4">
            <h3 className="font-black text-gray-800 text-lg mb-3">📝 Мой учёт</h3>
            {loading ? (
              <div className="text-center py-8 text-gray-400 font-semibold">Загружаем...</div>
            ) : records.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-4xl mb-2">📊</p>
                <p className="text-gray-500 font-semibold">Пока нет записей</p>
              </div>
            ) : (
              <div className="space-y-2">
                {records.map(rec => (
                  <div key={rec.id} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${rec.amount > 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                      {rec.amount > 0 ? <ArrowUpCircle size={18} className="text-green-600" /> : <ArrowDownCircle size={18} className="text-red-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-700 truncate">{rec.description}</p>
                      <p className="text-xs text-gray-400">{rec.date}</p>
                    </div>
                    <span className={`font-black text-base flex-shrink-0 ${rec.amount > 0 ? 'text-green-600' : 'text-red-500'}`}>
                      {rec.amount > 0 ? '+' : ''}{rec.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
