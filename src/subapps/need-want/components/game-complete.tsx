import { CheckCircle2 } from 'lucide-react'
import { Button } from './ui/button'

interface GameCompleteProps {
    score: number
    total: number
    onPlayAgain: () => void,
    onComplete: (coins: number) => void
}

export function GameComplete({ score, total, onPlayAgain, onComplete }: GameCompleteProps) {
    const percentage = Math.round((score / (total * 10)) * 100)

    const getMessage = () => {
        if (percentage === 100) return { emoji: '🏆', text: 'Превосходно! Ты финансовый гений!' }
        if (percentage >= 80) return { emoji: '🌟', text: 'Отлично! Ты хорошо понимаешь разницу!' }
        if (percentage >= 60) return { emoji: '👍', text: 'Хорошо! Но есть куда расти!' }
        return { emoji: '💪', text: 'Попробуй ещё раз! Практика ведёт к успеху!' }
    }
    const getCoins = () => {
        if (percentage === 100) return 15
        if (percentage >= 80) return 12
        if (percentage >= 60) return 10
        return 5
    }

    const message = getMessage()

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm p-4">
            <div className="bg-card bg-white rounded-3xl p-8 md:p-10 max-w-lg w-full shadow-2xl animate-bounce-in border-4 border-accent">
                <div className="flex flex-col items-center text-center gap-6">
                    <span className="text-8xl animate-bounce">{message.emoji}</span>

                    <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">
                        Игра окончена!
                    </h2>

                    <div className="flex items-center gap-3 bg-accent/20 px-6 py-4 rounded-2xl">
                        <span className="text-4xl">⭐</span>
                        <div className="text-left">
                            <p className="text-sm text-muted-foreground">Твой результат</p>
                            <p className="text-3xl font-extrabold text-accent">{score} очков</p>
                        </div>
                    </div>

                    <p className="text-xl text-foreground font-semibold">
                        {message.text}
                    </p>

                    <div className="w-full bg-muted rounded-full h-4 overflow-hidden">
                        <div
                            className="h-full bg-accent transition-all duration-1000 ease-out rounded-full"
                            style={{ width: `${percentage}%` }}
                        />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Правильных ответов: {percentage}%
                    </p>

                    <Button
                        onClick={onPlayAgain}
                        className="mt-4 px-10 py-7 text-xl font-bold rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                        🔄 Играть снова
                    </Button>
                    <button

                        onClick={() => onComplete(getCoins())}
                        className="mt-2 w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white font-bold text-base py-4 px-8 rounded-2xl transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
                    >
                        <CheckCircle2 className="w-5 h-5" />
                        Закончить
                    </button>
                </div>
            </div>
        </div>
    )
}
