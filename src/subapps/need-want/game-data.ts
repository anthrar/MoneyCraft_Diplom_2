export type ItemCategory = 'need' | 'want'

export interface GameItem {
    id: string
    name: string
    emoji: string
    category: ItemCategory
    explanation: string
}

export const gameItems: GameItem[] = [
    // Necessities (Надо)
    {
        id: '1',
        name: 'Зимняя куртка',
        emoji: '🧥',
        category: 'need',
        explanation: 'Тёплая одежда необходима для защиты от холода зимой!'
    },
    {
        id: '2',
        name: 'Школьные учебники',
        emoji: '📚',
        category: 'need',
        explanation: 'Учебники нужны для учёбы и получения знаний.'
    },
    {
        id: '3',
        name: 'Завтрак',
        emoji: '🥣',
        category: 'need',
        explanation: 'Еда — это базовая потребность для здоровья и энергии.'
    },
    {
        id: '4',
        name: 'Зимние ботинки',
        emoji: '👟',
        category: 'need',
        explanation: 'Обувь защищает ноги и необходима каждому.'
    },
    {
        id: '5',
        name: 'Лекарства от простуды',
        emoji: '💊',
        category: 'need',
        explanation: 'Здоровье — это самое важное! Лечиться нужно обязательно.'
    },
    {
        id: '6',
        name: 'Школьный рюкзак',
        emoji: '🎒',
        category: 'need',
        explanation: 'Рюкзак нужен для переноски учебников и школьных принадлежностей.'
    },
    {
        id: '7',
        name: 'Проезд в школу',
        emoji: '🚌',
        category: 'need',
        explanation: 'Добраться до школы — это необходимость для учёбы.'
    },
    {
        id: '8',
        name: 'Тетради и ручки',
        emoji: '✏️',
        category: 'need',
        explanation: 'Без них невозможно записывать уроки и делать домашние задания.'
    },
    // Wants (Хочу)
    {
        id: '9',
        name: 'Шоколадка',
        emoji: '🍫',
        category: 'want',
        explanation: 'Сладости — это вкусно, но не обязательно для жизни.'
    },
    {
        id: '10',
        name: 'Билет в кино',
        emoji: '🎬',
        category: 'want',
        explanation: 'Развлечения приятны, но можно обойтись и без них.'
    },
    {
        id: '11',
        name: 'Новая видеоигра',
        emoji: '🎮',
        category: 'want',
        explanation: 'Игры — это развлечение, а не необходимость.'
    },
    {
        id: '12',
        name: 'Модные кроссовки',
        emoji: '👟',
        category: 'want',
        explanation: 'Если обувь уже есть, новые модные — это желание, а не потребность.'
    },
    {
        id: '13',
        name: 'Газировка',
        emoji: '🥤',
        category: 'want',
        explanation: 'Можно попить воду — газировка это просто удовольствие.'
    },
    {
        id: '14',
        name: 'Игрушка',
        emoji: '🧸',
        category: 'want',
        explanation: 'Игрушки — это желание, которое можно отложить.'
    },
    {
        id: '15',
        name: 'Наклейки',
        emoji: '⭐',
        category: 'want',
        explanation: 'Коллекционирование — это хобби, а не необходимость.'
    },
    {
        id: '16',
        name: 'Мороженое',
        emoji: '🍦',
        category: 'want',
        explanation: 'Вкусное лакомство, но можно обойтись и без него.'
    },
    {
        id: '17',
        name: 'Поход в парк аттракционов',
        emoji: '🎡',
        category: 'want',
        explanation: 'Развлечения — это приятно, но не обязательно.'
    },
    {
        id: '18',
        name: 'Новый чехол для телефона',
        emoji: '📱',
        category: 'want',
        explanation: 'Если старый чехол работает, новый — это желание.'
    }
]

export function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
}

export function getRandomItems(count: number): GameItem[] {
    const shuffled = shuffleArray(gameItems)
    return shuffled.slice(0, count)
}
