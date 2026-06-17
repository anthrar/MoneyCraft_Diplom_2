import { AssetChoice } from './types';

export const ASSETS: AssetChoice[] = [
  {
    id: 'piggybank',
    name: 'Копилка',
    description: 'Надёжно, но деньги не растут. Зато ничего не потеряешь!',
    icon: 'PiggyBank',
    minReturn: 0,
    maxReturn: 0,
    riskLevel: 'none',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
  },
  {
    id: 'deposit',
    name: 'Вклад',
    description: 'Банк платит тебе 3% каждый месяц. Стабильно и безопасно.',
    icon: 'Landmark',
    minReturn: 0.03,
    maxReturn: 0.03,
    riskLevel: 'low',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-300',
  },
  {
    id: 'stocks',
    name: 'Акции',
    description: 'Могут вырасти на 10%, а могут упасть на 5%. Рискованно, но прибыльно!',
    icon: 'TrendingUp',
    minReturn: -0.05,
    maxReturn: 0.10,
    riskLevel: 'high',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-300',
  },
];

export const TOTAL_TURNS = 12;
export const PER_TURN_BUDGET = 1000;
export const STARTING_BALANCE = 0;

export const DIVERSIFICATION_TIPS = [
  'Не клади все яйца в одну корзину! Разные активы помогают снизить риск.',
  'Диверсификация — это когда ты распределяешь деньги между разными вариантами.',
  'Даже профессиональные инвесторы не вкладывают всё в один актив.',
  'Если акции упадут, вклад и копилка помогут сохранить часть денег.',
  'Смесь разных активов даёт более предсказуемый результат.',
];

export const EDUCATIONAL_FACTS = [
  'В реальной жизни инфляция обесценивает деньги в копилке — поэтому 0% это на самом деле убыток.',
  'Банковские вклады защищены государством до определённой суммы.',
  'Акции крупных компаний исторически растут на 7-10% в год в среднем.',
  'Профессионалы рекомендуют иметь деньги в разных активах на случай кризиса.',
  'Чем дольше ты держишь акции, тем выше шанс, что они вырастут.',
  'Вклад помогает накопить на короткие цели, акции — на долгосрочные.',
];
