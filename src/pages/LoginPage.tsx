import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Star, Sparkles, AlertCircle } from 'lucide-react';

const AVATARS = ['🦊', '🐼', '🐸', '🦁', '🐯', '🐨', '🐙', '🦄', '🐉', '🦋'];

type Mode = 'choice' | 'login' | 'signup-kid' | 'signup-parent';

export default function LoginPage() {
  const { signIn, signUpAsKid, signUpAsParent } = useAuth();
  const [mode, setMode] = useState<Mode>('choice');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🦊');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    let result: { error: string | null };

    if (mode === 'login') {
      result = await signIn(email, password);
    } else if (mode === 'signup-kid') {
      result = await signUpAsKid(email, password, username, avatar);
    } else {
      result = await signUpAsParent(email, password, name);
    }

    if (result.error) {
      setError(result.error);
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
    setLoading(false);
  }

  if (mode === 'choice') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-400 via-blue-300 to-cyan-400 flex items-center justify-center p-4 overflow-hidden relative">
        {['⭐', '🌟', '✨', '💫', '🌈', '🎈', '🎉', '🍭'].map((icon, i) => (
          <div key={i} className="absolute text-2xl opacity-70 pointer-events-none select-none"
            style={{ left: `${10 + i * 12}%`, top: `${5 + (i % 3) * 20}%`, animation: `float ${2 + i * 0.4}s ease-in-out infinite`, animationDelay: `${i * 0.3}s` }}>
            {icon}
          </div>
        ))}

        <div className="w-full max-w-sm relative z-10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-xl mb-3 text-5xl">
              🏠
            </div>
            <h1 className="text-3xl font-black text-white drop-shadow-lg">Мой Кабинет</h1>
            <p className="text-white/80 font-semibold mt-1">Кто ты?</p>
          </div>

          <div className="space-y-3">
            <button onClick={() => { setMode('login'); setError(''); }}
              className="w-full bg-white rounded-3xl shadow-xl p-6 border-4 border-yellow-300 active:scale-95 transition-transform">
              <div className="text-4xl mb-2">👶</div>
              <h3 className="font-black text-xl text-gray-800">Я ребёнок</h3>
              <p className="text-sm text-gray-500 mt-1">Войти в мой кабинет</p>
            </button>

            <button onClick={() => { setMode('signup-kid'); setError(''); }}
              className="w-full bg-gradient-to-r from-green-400 to-emerald-500 text-white rounded-3xl shadow-xl p-6 border-4 border-green-300 active:scale-95 transition-transform">
              <div className="text-4xl mb-2">✨</div>
              <h3 className="font-black text-xl">Новый кабинет ребёнка</h3>
              <p className="text-sm text-white/80 mt-1">Зарегистрироваться</p>
            </button>

            <button onClick={() => { setMode('login'); setError(''); }}
              className="w-full bg-white rounded-3xl shadow-xl p-6 border-4 border-blue-300 active:scale-95 transition-transform">
              <div className="text-4xl mb-2">👨‍👩‍👧</div>
              <h3 className="font-black text-xl text-gray-800">Я родитель</h3>
              <p className="text-sm text-gray-500 mt-1">Войти в мой кабинет</p>
            </button>

            <button onClick={() => { setMode('signup-parent'); setError(''); }}
              className="w-full bg-gradient-to-r from-purple-400 to-pink-500 text-white rounded-3xl shadow-xl p-6 border-4 border-purple-300 active:scale-95 transition-transform">
              <div className="text-4xl mb-2">📋</div>
              <h3 className="font-black text-xl">Новый кабинет родителя</h3>
              <p className="text-sm text-white/80 mt-1">Зарегистрироваться</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-400 via-blue-300 to-cyan-400 flex items-center justify-center p-4 overflow-hidden relative">
      {['⭐', '🌟', '✨', '💫'].map((icon, i) => (
        <div key={i} className="absolute text-2xl opacity-70 pointer-events-none select-none"
          style={{ left: `${10 + i * 25}%`, top: `${5 + i * 25}%`, animation: `float ${2 + i * 0.5}s ease-in-out infinite`, animationDelay: `${i * 0.3}s` }}>
          {icon}
        </div>
      ))}

      <div className={`w-full max-w-sm relative z-10 transition-transform duration-100 ${shake ? 'animate-shake' : ''}`}>
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-xl mb-3 text-5xl">
            {mode === 'login' ? '🔑' : mode === 'signup-kid' ? '👶' : '👨‍💼'}
          </div>
          <h1 className="text-3xl font-black text-white drop-shadow-lg">Мой Кабинет</h1>
          <p className="text-white/80 font-semibold mt-1">
            {mode === 'login' ? 'Вход' : mode === 'signup-kid' ? 'Регистрация ребёнка' : 'Регистрация родителя'}
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-6 border-4 border-yellow-300">
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup-kid' && (
              <>
                <div>
                  <label className="block text-sm font-bold text-gray-600 mb-1">Твоё имя</label>
                  <input type="text" value={username} onChange={e => setUsername(e.target.value)} required
                    placeholder="Как тебя зовут?" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base font-semibold focus:border-blue-400 focus:outline-none transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-600 mb-2">Выбери аватар</label>
                  <div className="grid grid-cols-5 gap-2">
                    {AVATARS.map(a => (
                      <button key={a} type="button" onClick={() => setAvatar(a)}
                        className={`text-2xl h-11 rounded-xl transition-all duration-150 ${avatar === a ? 'bg-yellow-200 border-2 border-yellow-400 scale-110 shadow-md' : 'bg-gray-100 border-2 border-transparent hover:bg-yellow-100'}`}>
                        {a}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {mode === 'signup-parent' && (
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-1">Твоё имя</label>
                <input type="text" value={name} onChange={e => setName(e.target.value)} required
                  placeholder="Как вас зовут?" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base font-semibold focus:border-blue-400 focus:outline-none transition-colors" />
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-gray-600 mb-1">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                placeholder="твой@email.com" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base font-semibold focus:border-blue-400 focus:outline-none transition-colors" />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-600 mb-1">Пароль</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                placeholder="••••••••" className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-base font-semibold focus:border-blue-400 focus:outline-none transition-colors" />
            </div>

            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 font-semibold flex items-center gap-2">
                <AlertCircle size={16} /> {error}
              </div>
            )}

            <button type="submit" disabled={loading}
              className={`w-full py-4 rounded-2xl font-black text-white text-lg shadow-lg transition-all duration-200 active:scale-95 ${loading ? 'opacity-70 cursor-not-allowed' : ''} ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                  : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
              }`}>
              {loading ? <span className="flex items-center justify-center gap-2"><span className="inline-block w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" /> Загружаем...</span> : mode === 'login' ? <span className="flex items-center justify-center gap-2"><Star size={20} /> Войти!</span> : <span className="flex items-center justify-center gap-2"><Sparkles size={20} /> Создать аккаунт!</span>}
            </button>
          </form>

          <button onClick={() => setMode('choice')} className="w-full mt-4 text-gray-500 font-semibold text-sm hover:text-gray-700 transition-colors">
            ← Вернуться к выбору
          </button>
        </div>
      </div>
    </div>
  );
}
