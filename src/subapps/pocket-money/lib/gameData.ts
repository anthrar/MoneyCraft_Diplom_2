export interface Expense {
  id: string;
  day: number;
  title: string;
  description: string;
  amount: number;
  category: 'food' | 'transport' | 'fun' | 'social' | 'health' | 'necessity';
  isRequired: boolean;
  icon: string;
  consequence?: string;
}

export interface Reward {
  id: string;
  day: number;
  title: string;
  description: string;
  amount: number;
  icon: string;
  reason: string;
}

export interface GameResult {
  expense: Expense;
  paid: boolean;
}

export const TOTAL_BUDGET = 1000;
export const TOTAL_DAYS = 30;

export const EXPENSES: Expense[] = [
  { id: 'e1', day: 1, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e2', day: 1, title: 'Проезд домой', description: 'Автобус до дома после школы', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e3', day: 2, title: 'Газировка в киоске', description: 'Холодный лимонад в жаркий день', amount: 50, category: 'fun', isRequired: false, icon: '🥤' },
  { id: 'e4', day: 2, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e5', day: 3, title: 'Проезд в школу', description: 'Автобус до школы утром', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e6', day: 3, title: 'Мороженое с друзьями', description: 'Сходили после школы за мороженым', amount: 60, category: 'fun', isRequired: false, icon: '🍦' },
  { id: 'e7', day: 4, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e8', day: 5, title: 'Подарок другу', description: 'У Миши день рождения — нужен подарок', amount: 150, category: 'social', isRequired: false, icon: '🎁', consequence: 'Миша обидится, что ты пришёл без подарка' },
  { id: 'e9', day: 5, title: 'Кино с классом', description: 'Класс идёт в кино на новый фильм', amount: 200, category: 'fun', isRequired: false, icon: '🎬' },
  { id: 'e10', day: 6, title: 'Проезд домой', description: 'Автобус до дома в выходной', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся просить родителей подвезти' },
  { id: 'e11', day: 7, title: 'Канцтовары', description: 'Закончился ластик и ручки', amount: 70, category: 'necessity', isRequired: true, icon: '✏️', consequence: 'Не чем писать на уроках' },
  { id: 'e12', day: 8, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e13', day: 8, title: 'Чипсы после школы', description: 'Захотелось перекусить', amount: 45, category: 'fun', isRequired: false, icon: '🍟' },
  { id: 'e14', day: 9, title: 'Аптека', description: 'Заболело горло — нужны пастилки', amount: 90, category: 'health', isRequired: true, icon: '💊', consequence: 'Болезнь может затянуться' },
  { id: 'e15', day: 10, title: 'Проезд в школу', description: 'Автобус до школы утром', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e16', day: 11, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e17', day: 12, title: 'Игра в телефон', description: 'Донат в любимую игру', amount: 120, category: 'fun', isRequired: false, icon: '🎮' },
  { id: 'e18', day: 13, title: 'Поход в кафе', description: 'Позвали друзья в кафе', amount: 180, category: 'social', isRequired: false, icon: '☕' },
  { id: 'e19', day: 14, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e20', day: 15, title: 'Тетрадь для рисования', description: 'Нужна на уроки ИЗО', amount: 55, category: 'necessity', isRequired: true, icon: '📒', consequence: 'Учитель поставит замечание' },
  { id: 'e21', day: 16, title: 'Проезд домой', description: 'Автобус до дома', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e22', day: 17, title: 'Конфеты к чаю', description: 'Угостить одноклассников', amount: 60, category: 'social', isRequired: false, icon: '🍬' },
  { id: 'e23', day: 18, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e24', day: 19, title: 'Боулинг с классом', description: 'Выезд класса на боулинг', amount: 250, category: 'fun', isRequired: false, icon: '🎳' },
  { id: 'e25', day: 20, title: 'Проезд в школу', description: 'Автобус до школы утром', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e26', day: 21, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e27', day: 22, title: 'Скачать музыку', description: 'Подписка на музыкальный сервис', amount: 99, category: 'fun', isRequired: false, icon: '🎵' },
  { id: 'e28', day: 23, title: 'Проезд домой', description: 'Автобус до дома', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e29', day: 24, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e30', day: 25, title: 'Книга для чтения', description: 'Интересная книга в магазине', amount: 140, category: 'fun', isRequired: false, icon: '📚' },
  { id: 'e31', day: 26, title: 'Проезд в школу', description: 'Автобус до школы утром', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e32', day: 27, title: 'Обед в школе', description: 'Комплексный обед в школьной столовой', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
  { id: 'e33', day: 28, title: 'Стикеры и наклейки', description: 'Красивые стикеры для ноутбука', amount: 75, category: 'fun', isRequired: false, icon: '✨' },
  { id: 'e34', day: 29, title: 'Проезд домой', description: 'Автобус до дома', amount: 30, category: 'transport', isRequired: true, icon: '🚌', consequence: 'Придётся идти пешком 40 минут' },
  { id: 'e35', day: 29, title: 'Пицца с друзьями', description: 'Последняя пятница месяца — отмечаем!', amount: 200, category: 'social', isRequired: false, icon: '🍕' },
  { id: 'e36', day: 30, title: 'Обед в школе', description: 'Последний день месяца', amount: 80, category: 'food', isRequired: true, icon: '🍱', consequence: 'Придётся терпеть голод до вечера' },
];

export const CATEGORY_LABELS: Record<Expense['category'], string> = {
  food: 'Еда',
  transport: 'Транспорт',
  fun: 'Развлечения',
  social: 'Общение',
  health: 'Здоровье',
  necessity: 'Необходимое',
};

export const CATEGORY_COLORS: Record<Expense['category'], string> = {
  food: 'bg-amber-100 text-amber-800 border-amber-200',
  transport: 'bg-sky-100 text-sky-800 border-sky-200',
  fun: 'bg-rose-100 text-rose-800 border-rose-200',
  social: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  health: 'bg-red-100 text-red-800 border-red-200',
  necessity: 'bg-slate-100 text-slate-800 border-slate-200',
};

export const REWARDS: Reward[] = [
  { id: 'r1', day: 2, title: 'Убрал комнату', description: 'Родители дали награду за чистоту', amount: 150, icon: '🧹', reason: 'За помощь по дому' },
  { id: 'r2', day: 5, title: 'Помог бабушке', description: 'Бабушка дала денег за помощь в огороде', amount: 200, icon: '🌻', reason: 'За работу в саду' },
  { id: 'r3', day: 8, title: 'Нашёл кошелёк', description: 'Нашёл потерянный кошелёк и вернул владельцу', amount: 100, icon: '👜', reason: 'Вознаграждение за честность' },
  { id: 'r4', day: 11, title: 'Хороший тест', description: 'Родители дали премию за хороший результат', amount: 180, icon: '📚', reason: 'За отличную оценку' },
  { id: 'r5', day: 15, title: 'Помощь соседу', description: 'Помог соседу с покупками', amount: 120, icon: '🛒', reason: 'За доброту' },
  { id: 'r6', day: 18, title: 'Выполнил задание', description: 'Папа дал деньги за работу в гараже', amount: 160, icon: '🔧', reason: 'За добросовестную работу' },
  { id: 'r7', day: 22, title: 'Кэшбэк', description: 'Вернулась часть денег за покупку с бонусной картой', amount: 80, icon: '💳', reason: 'Бонусы от магазина' },
  { id: 'r8', day: 26, title: 'Подработка', description: 'Заработал деньги на удалённой работе', amount: 200, icon: '💻', reason: 'За выполнение проекта' },
];
