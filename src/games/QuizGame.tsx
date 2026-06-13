import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, Topic, MiniGame } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { ArrowLeft, Star } from 'lucide-react';

type Props = {
  game: MiniGame;
  topic: Topic;
  onBack: () => void;
  onComplete: (stars: number, coins: number) => void;
};

interface Question {
  q: string;
  a: string[];
  correct: number;
}

const ALL_QUESTIONS: Record<string, Question[][]> = {
  'budgeting-basics': [
    [
      { q: 'Бюджет — это...?', a: ['План доходов и расходов', 'Трата всех денег', 'Заём в банке', 'Копилка'], correct: 0 },
      { q: 'Что нужно делать с деньгами в первую очередь?', a: ['Планировать расходы', 'Тратить всё сразу', 'Никогда не трогать', 'Отдать другу'], correct: 0 },
      { q: 'Что такое доход?', a: ['Деньги, которые получаешь', 'Деньги, которые тратишь', 'Долг', 'Налог'], correct: 0 },
      { q: 'Что такое расход?', a: ['Деньги, которые тратишь', 'Деньги, которые получаешь', 'Сбережения', 'Прибыль'], correct: 0 },
      { q: 'Эмерджи-фонд — это...?', a: ['Запас денег на экстренный случай', 'Игра', 'Название банка', 'Вид налога'], correct: 0 },
    ],
    [
      { q: 'Какой доход является регулярным?', a: ['Зарплата', 'Подарок на день рождения', 'Выигрыш в лотерею', 'Находка на улице'], correct: 0 },
      { q: 'К нерегулярным расходам относится?', a: ['Покупка подарка', 'Оплата электричества', 'Покупка хлеба', 'Оплата интернета'], correct: 0 },
      { q: 'Что такое фиксированные расходы?', a: ['Одинаковые каждый месяц', 'Разные каждый месяц', 'Только на развлечения', 'Только на еду'], correct: 0 },
      { q: 'Зачем нужно вести учёт расходов?', a: ['Чтобы понимать куда уходят деньги', 'Чтобы хвастаться', 'Обязательно по закону', 'Не нужно вообще'], correct: 0 },
      { q: 'Если доходы больше расходов, это называется...?', a: ['Профицит', 'Дефицит', 'Баланс', 'Кредит'], correct: 0 },
    ],
    [
      { q: 'Первый шаг в планировании бюджета?', a: ['Записать все доходы', 'Пойти в магазин', 'Взять кредит', 'Купить всё сразу'], correct: 0 },
      { q: 'Правило 50/30/20 означает...?', a: ['50% нужды, 30% желания, 20% сбережения', '50% сбережения, 30% нужды, 20% желания', '50% желания, 30% нужды, 20% сбережения', '50% нужды, 30% сбережения, 20% желания'], correct: 0 },
      { q: 'Что помогает сэкономить при планировании?', a: ['Сравнение цен', 'Покупка самого дорогого', 'Импульсивные покупки', 'Не смотреть на цены'], correct: 0 },
      { q: 'Если расходы больше доходов, нужно...?', a: ['Уменьшить расходы', 'Взять кредит', 'Не обращать внимания', 'Попросить у всех'], correct: 0 },
      { q: 'Что такое финансовая подушка?', a: ['Сбережения на 3-6 месяцев жизни', 'Мягкая подушка', 'Банковский вклад', 'Страховка'], correct: 0 },
    ],
  ],
  'saving-goals': [
    [
      { q: 'Цель сбережений — это...?', a: ['То, на что мы копим деньги', 'Трата денег', 'Потеря денег', 'Долг'], correct: 0 },
      { q: 'Краткосрочная цель — это цель на срок...?', a: ['До 1 года', '10 лет', '1 неделю', '1 день'], correct: 0 },
      { q: 'Долгосрочная цель — это цель на срок...?', a: ['Более 5 лет', '1 месяц', '1 год', '1 неделю'], correct: 0 },
      { q: 'Какой первый шаг к цели сбережений?', a: ['Определить сумму', 'Купить всё сразу', 'Попросить денег', 'Забыть о ней'], correct: 0 },
      { q: 'Что помогает достичь цели быстрее?', a: ['Регулярные откладывания', 'Тратить больше', 'Не думать о цели', 'Ждать чудо'], correct: 0 },
    ],
    [
      { q: 'Копилка помогает...?', a: ['Накапливать деньги постепенно', 'Тратить быстрее', 'Прятать деньги от всех', 'Считать долги'], correct: 0 },
      { q: 'Как часто нужно пополнять копилку?', a: ['Регулярно, например каждую неделю', 'Только когда много денег', 'Никогда', 'Раз в 10 лет'], correct: 0 },
      { q: 'Что лучше: копить сразу большую сумму или понемногу?', a: ['Понемногу, но регулярно', 'Только большую', 'Не копить вообще', 'Ждать подарка'], correct: 0 },
      { q: 'Что такое «видимая цель» в копилке?', a: ['Картинка того, на что копишь', 'Стеклянная банка', 'Монета', 'Банк'], correct: 0 },
      { q: 'Если ты уже накопил на мечту, нужно ли продолжать копить?', a: ['Да, ставить новую цель', 'Нет, всё потратить', 'Выбросить копилку', 'Забыть про деньги'], correct: 0 },
    ],
    [
      { q: 'Правило 10% означает...?', a: ['Откладывать 10% от каждого дохода', 'Тратить только 10%', 'Дарить 10% друзьям', 'Платить 10% налог'], correct: 0 },
      { q: 'Если ты получаешь 100 монет, сколько нужно отложить по правилу 10%?', a: ['10 монет', '50 монет', '1 монету', '100 монет'], correct: 0 },
      { q: 'Зачем откладывать процент от дохода?', a: ['Чтобы создавать сбережения', 'Потому что так надо', 'Чтобы меньше тратить', 'Для налогов'], correct: 0 },
      { q: 'Что сложного в правиле 10%?', a: ['Нужна дисциплина', 'Ничего', 'Это легко', 'Нужен калькулятор'], correct: 0 },
      { q: 'Откладывать 10% — это...?', a: ['Хорошая привычка', 'Пустая трата', 'Обязательно по закону', 'Невозможно'], correct: 0 },
    ],
  ],
  'smart-spending': [
    [
      { q: 'Как зарабатывать деньги responsibly?', a: ['Трудиться и учиться', 'Просить у всех', 'Брать в долг', 'Ничего не делать'], correct: 0 },
      { q: 'Что такое награда за труд?', a: ['Оплата за работу', 'Подарок', 'Штраф', 'Налог'], correct: 0 },
      { q: 'Какой навык помогает зарабатывать?', a: ['Образование и умения', 'Лень', 'Хитрость', 'Везение'], correct: 0 },
      { q: 'Можно ли зарабатывать на хобби?', a: ['Да, если оно полезно другим', 'Нет, никогда', 'Только если повезёт', 'Хобби — это только трата'], correct: 0 },
      { q: 'Что помогает увеличить заработок?', a: ['Новые навыки', 'Меньше работать', 'Жаловаться', 'Ждать'], correct: 0 },
    ],
    [
      { q: 'За какой труд дают награду?', a: ['За полезную работу', 'За ничегонеделание', 'За капризы', 'За грубость'], correct: 0 },
      { q: 'Что такое премия?', a: ['Дополнительная награда за хорошие результаты', 'Штраф', 'Обычная зарплата', 'Налог'], correct: 0 },
      { q: 'Награда бывает не только деньгами, но и...?', a: ['Похвалой и признанием', 'Только деньгами', 'Только вещами', 'Ничем'], correct: 0 },
      { q: 'Если работа выполнена плохо, награда будет...?', a: ['Меньше или отсутствовать', 'Одинаковой', 'Больше', 'Не важно'], correct: 0 },
      { q: 'Регулярный труд приносит...?', a: ['Стабильный доход', 'Ничего', 'Только усталость', 'Проблемы'], correct: 0 },
    ],
    [
      { q: 'За что дают звёздочки в приложении?', a: ['За прохождение игр', 'За красивый аватар', 'Просто так', 'За молчание'], correct: 0 },
      { q: 'Звёздочки можно обменять на...?', a: ['Монеты', 'Ничего', 'Аватар', 'Пароль'], correct: 0 },
      { q: 'Монеты в приложении — это...?', a: ['Виртуальная валюта для обучения', 'Реальные деньги', 'Бесполезные значки', 'Пароли'], correct: 0 },
      { q: 'Как заработать больше звёзд?', a: ['Играть и учиться', 'Ничего не делать', 'Тратить монеты', 'Удалить аккаунт'], correct: 0 },
      { q: 'Зачем нужны звёздочки и монеты?', a: ['Чтобы учиться обращаться с деньгами', 'Для красоты', 'Не нужны', 'Чтобы хвастаться'], correct: 0 },
    ],
    [
      { q: 'Нужное — это...?', a: ['То, без чего нельзя обойтись', 'То, что хочется', 'Самое дорогое', 'Самое красивое'], correct: 0 },
      { q: 'Желаемое — это...?', a: ['То, что хочется, но можно без него', 'То, что нужно для жизни', 'Еда', 'Лекарства'], correct: 0 },
      { q: 'Что из этого «нужное»?', a: ['Еда', 'Игрушка', 'Конфета', 'Мороженое'], correct: 0 },
      { q: 'Что из этого «желаемое»?', a: ['Новая игра', 'Хлеб', 'Молоко', 'Тетрадь'], correct: 0 },
      { q: 'Сначала нужно покупать...?', a: ['Нужное', 'Желаемое', 'Самое дорогое', 'Что красивее'], correct: 0 },
    ],
    [
      { q: 'Зачем сравнивать цены?', a: ['Чтобы найти лучшее предложение', 'Чтобы купить самое дорогое', 'Не нужно сравнивать', 'Потому что так модно'], correct: 0 },
      { q: 'Один товар стоит 100₽, другой 80₽. Какой выгоднее?', a: ['За 80₽, если качество одинаковое', 'За 100₽ — дороже значит лучше', 'Без разницы', 'Оба плохие'], correct: 0 },
      { q: 'Где можно сравнить цены?', a: ['В разных магазинах и онлайн', 'Только в одном магазине', 'Спросить у одного друга', 'Нигде'], correct: 0 },
      { q: 'Скидка — это...?', a: ['Снижение цены', 'Повышение цены', 'Обман', 'Налог'], correct: 0 },
      { q: 'Всегда ли товар со скидкой — хорошая покупка?', a: ['Нет, если он не нужен', 'Да, всегда', 'Скидки не бывают', 'Только дорогие товары'], correct: 0 },
    ],
    [
      { q: 'Умный покупатель сначала...?', a: ['Думает, нужна ли вещь', 'Берёт всё что нравится', 'Берёт самое дорогое', 'Спрашивает друзей'], correct: 0 },
      { q: 'Что такое импульсивная покупка?', a: ['Покупка без раздумий', 'Хорошая сделка', 'Запланированная покупка', 'Скидка'], correct: 0 },
      { q: 'Правило 24 часа помогает...?', a: ['Избежать импульсивных покупок', 'Купить быстрее', 'Заработать деньги', 'Получить скидку'], correct: 0 },
      { q: 'Перед покупкой нужно спросить себя...?', a: ['Нужно ли мне это?', 'Красивое ли это?', 'Дорогое ли это?', 'Что скажут друзья?'], correct: 0 },
      { q: 'Умный покупатель — это тот, кто...?', a: ['Тратит деньги с умом', 'Никогда не тратит', 'Покупает всё', 'Покупает самое дешёвое'], correct: 0 },
    ],
  ],
};

function getQuestions(gameType: string, gameOrder: number): Question[] {
  const bank = ALL_QUESTIONS[gameType];
  if (!bank || bank.length === 0) {
    return [
      { q: 'Что такое деньги?', a: ['Средство обмена', 'Бумага', 'Игрушка', 'Еда'], correct: 0 },
      { q: 'Зачем нужно копить?', a: ['На будущее', 'Не нужно', 'Потому что все копят', 'Не знаю'], correct: 0 },
      { q: 'Что такое зарплата?', a: ['Оплата за труд', 'Подарок', 'Штраф', 'Налог'], correct: 0 },
    ];
  }
  const idx = Math.min(gameOrder - 1, bank.length - 1);
  return bank[idx];
}

export default function QuizGame({ game, topic, onBack, onComplete }: Props) {
  const { kidProfile } = useAuth();
  const questions = getQuestions(game.game_type, game.order);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [stars, setStars] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [helperMsg, setHelperMsg] = useState(`${game.title}! Отвечай на вопросы, а я буду помогать! Ты готов?`);
  const [helperMood, setHelperMood] = useState<'happy' | 'excited' | 'proud' | 'thinking' | 'sad' | 'cheerful'>('cheerful');

  const q = questions[qIdx];

  const handleFinish = useCallback(async (finalScore: number) => {
    const starsEarned = finalScore === questions.length ? 3 : finalScore >= Math.ceil(questions.length * 0.6) ? 2 : finalScore > 0 ? 1 : 0;
    const coins = finalScore * 3;

    setStars(starsEarned);
    setCoinsEarned(coins);
    setFinished(true);

    if (starsEarned === 3) {
      setHelperMsg(`Вау, идеально! ${finalScore}/${questions.length}! Ты просто гений! 3 звезды — твои!`);
      setHelperMood('proud');
    } else if (starsEarned === 2) {
      setHelperMsg(`Молодец! ${finalScore}/${questions.length} правильных! 2 звезды — отличный результат!`);
      setHelperMood('excited');
    } else {
      setHelperMsg(`${finalScore}/${questions.length} правильных. Не сдавайся! Попробуй ещё раз — у тебя получится!`);
      setHelperMood('happy');
    }

    if (kidProfile) {
      const { data: existingProgress } = await supabase
        .from('game_progress')
        .select('*')
        .eq('kid_id', kidProfile.id)
        .eq('game_id', game.id)
        .maybeSingle();

      if (existingProgress) {
        await supabase
          .from('game_progress')
          .update({
            completed: true,
            stars: Math.max(existingProgress.stars, starsEarned),
            coins_earned: Math.max(existingProgress.coins_earned, coins),
            attempts: existingProgress.attempts + 1,
            last_played: new Date().toISOString(),
          })
          .eq('id', existingProgress.id);
      } else {
        await supabase.from('game_progress').insert({
          kid_id: kidProfile.id,
          game_id: game.id,
          completed: true,
          stars: starsEarned,
          coins_earned: coins,
          attempts: 1,
        });
      }

      const { data: wallet } = await supabase
        .from('wallets')
        .select('balance, total_earned')
        .eq('kid_id', kidProfile.id)
        .maybeSingle();

      if (wallet) {
        await supabase
          .from('wallets')
          .update({
            balance: wallet.balance + coins,
            total_earned: wallet.total_earned + coins,
          })
          .eq('kid_id', kidProfile.id);
      }

      await supabase.from('wallet_transactions').insert({
        kid_id: kidProfile.id,
        amount: coins,
        reason: `Игра: ${game.title}`,
      });

      await supabase
        .from('kids_profiles')
        .update({ stars: (kidProfile.stars || 0) + starsEarned })
        .eq('id', kidProfile.id);
    }
  }, [game, kidProfile, questions.length]);

  function answer(idx: number) {
    if (chosen !== null) return;
    setChosen(idx);
    const correct = idx === q.correct;
    const newScore = correct ? score + 1 : score;
    if (correct) {
      setHelperMsg('Правильно! Ты молодец! Так держать!');
      setHelperMood('excited');
    } else {
      setHelperMsg(`Не угадал... Правильный ответ: "${q.a[q.correct]}". Ничего, в следующий раз получится!`);
      setHelperMood('thinking');
    }
    if (correct) setScore(newScore);

    setTimeout(() => {
      if (qIdx + 1 >= questions.length) {
        handleFinish(newScore);
      } else {
        setQIdx(qIdx + 1);
        setChosen(null);
      }
    }, 1500);
  }

  const timerPct = ((qIdx + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-amber-300 to-yellow-400 p-4">
      <header className="flex items-center justify-between mb-4 pt-2">
        <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div className="text-center">
          <h1 className="text-lg font-black text-white drop-shadow">{game.title}</h1>
          <p className="text-xs text-white/70">{topic.title}</p>
        </div>
        <div className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center text-xs font-black text-gray-700">
          {qIdx + 1}/{questions.length}
        </div>
      </header>

      <CharacterAvatar message={helperMsg} mood={helperMood} />

      {/* Progress bar */}
      <div className="bg-white/80 rounded-full h-3 mb-5 overflow-hidden">
        <div className="h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all duration-500" style={{ width: `${timerPct}%` }} />
      </div>

      {/* Score */}
      <div className="bg-white/80 rounded-2xl px-4 py-2 mb-4 flex items-center justify-between">
        <span className="font-black text-gray-700">Счёт: {score}</span>
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full ${i < qIdx ? (i < score ? 'bg-green-500' : 'bg-red-400') : i === qIdx ? 'bg-yellow-400' : 'bg-gray-200'}`} />
          ))}
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 text-center">
        <p className="text-xl font-black text-gray-800">{q.q}</p>
      </div>

      {/* Choices */}
      <div className="space-y-3 mb-6">
        {q.a.map((ans: string, idx: number) => (
          <button
            key={idx}
            onClick={() => answer(idx)}
            disabled={chosen !== null}
            className={`w-full py-4 rounded-2xl font-bold text-base shadow-lg active:scale-95 transition-all duration-200 ${
              chosen === null
                ? 'bg-white text-gray-800 border-2 border-white hover:shadow-xl'
                : idx === q.correct
                  ? 'bg-green-400 text-white border-2 border-green-300'
                  : idx === chosen
                    ? 'bg-red-400 text-white border-2 border-red-300'
                    : 'bg-white/60 text-gray-400 border-2 border-white/60'
            }`}
          >
            {ans}
          </button>
        ))}
      </div>

      {/* Result overlay */}
      {finished && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 shadow-2xl text-center max-w-sm w-full">
            <div className="text-6xl mb-3">{stars === 3 ? '🏆' : stars === 2 ? '🌟' : '✨'}</div>
            <h2 className="text-2xl font-black text-gray-800 mb-1">Тест пройден!</h2>
            <p className="text-gray-500 font-semibold mb-4">{score} из {questions.length} правильных</p>
            <div className="flex justify-center gap-2 mb-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${i < stars ? 'bg-yellow-200' : 'bg-gray-100'}`}>
                  <Star size={20} className={i < stars ? 'text-yellow-500 fill-yellow-400' : 'text-gray-300'} />
                </div>
              ))}
            </div>
            <div className="bg-yellow-50 rounded-2xl p-4 mb-5">
              <p className="text-3xl font-black text-yellow-600">+{coinsEarned} 🪙</p>
              <p className="text-sm text-yellow-700 font-semibold">монет заработано!</p>
            </div>
            <button
              onClick={() => onComplete(stars, coinsEarned)}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl py-4 font-black text-lg shadow-lg active:scale-95 transition-transform"
            >
              К играм
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
