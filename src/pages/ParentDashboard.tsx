import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { LogOut, Settings, TrendingUp } from 'lucide-react';

type KidStat = { id: string; username: string; avatar: string; stars: number; balance: number };

export default function ParentDashboard() {
  const { parentProfile, signOut } = useAuth();
  const [kids, setKids] = useState<KidStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKids = async () => {
      const { data } = await supabase
        .from('kids_profiles')
        .select('id, username, avatar, stars, created_at');

      if (data) {
        const enriched = await Promise.all(data.map(async (kid) => {
          const { data: wallet } = await supabase
            .from('wallets')
            .select('balance')
            .eq('kid_id', kid.id)
            .maybeSingle();
          return {
            id: kid.id,
            username: kid.username,
            avatar: kid.avatar,
            stars: kid.stars,
            balance: wallet?.balance || 0,
          };
        }));
        setKids(enriched);
      }
      setLoading(false);
    };

    fetchKids();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-300 via-pink-200 to-red-200 p-4">
      <header className="flex items-center justify-between mb-6 pt-2">
        <div>
          <p className="text-xs font-bold text-purple-700 uppercase tracking-wide">Добро пожаловать!</p>
          <h2 className="text-2xl font-black text-gray-800">{parentProfile?.name}</h2>
        </div>
        <div className="flex gap-2">
          <button className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-gray-400 hover:text-purple-500 transition-colors">
            <Settings size={18} />
          </button>
          <button onClick={signOut} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <div className="bg-white rounded-3xl shadow-lg p-6 mb-6 border-2 border-pink-100">
        <h3 className="text-lg font-black text-gray-800 mb-4">Прогресс детей</h3>
        {loading ? (
          <p className="text-gray-400 text-center py-8">Загружаем...</p>
        ) : kids.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-4xl mb-2">👨‍👧‍👦</p>
            <p className="text-gray-500 font-semibold">Ещё нет привязанных детей</p>
          </div>
        ) : (
          <div className="space-y-3">
            {kids.map(kid => (
              <div key={kid.id} className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white shadow-md flex items-center justify-center text-2xl border-2 border-purple-200">
                  {kid.avatar}
                </div>
                <div className="flex-1">
                  <h4 className="font-black text-gray-800">{kid.username}</h4>
                  <div className="flex gap-4 text-sm mt-1">
                    <span className="font-semibold text-yellow-600">⭐ {kid.stars} звёзд</span>
                    <span className="font-semibold text-green-600">🪙 {kid.balance} монет</span>
                  </div>
                </div>
                <div className="text-purple-400">›</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl shadow-lg p-6 border-2 border-pink-100">
        <h3 className="text-lg font-black text-gray-800 mb-4 flex items-center gap-2">
          <TrendingUp size={20} /> Рекомендации
        </h3>
        <div className="space-y-2 text-sm text-gray-600">
          <p>• Поощряйте детей играть в образовательные игры</p>
          <p>• Проверяйте их прогресс еженедельно</p>
          <p>• Помогите им установить финансовые цели</p>
          <p>• Переводите награды в реальные деньги</p>
        </div>
      </div>
    </div>
  );
}
