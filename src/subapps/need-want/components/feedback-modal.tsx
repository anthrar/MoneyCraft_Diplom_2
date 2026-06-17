import { useEffect } from 'react'
import { Button } from './ui/button'

interface FeedbackModalProps {
    isCorrect: boolean
    itemName: string
    explanation: string
    onContinue: () => void
}

export function FeedbackModal({ isCorrect, itemName, explanation, onContinue }: FeedbackModalProps) {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
                onContinue()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [onContinue])

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 backdrop-blur-sm p-4">
            <div className={`
        bg-card bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl
        animate-bounce-in border-4
        ${isCorrect ? 'border-accent' : 'border-primary'}
      `}>
                <div className="flex flex-col items-center text-center gap-4">
                    <span className="text-6xl">
                        {isCorrect ? '🎉' : '🤔'}
                    </span>

                    <h3 className={`text-2xl font-extrabold ${isCorrect ? 'text-accent' : 'text-primary'}`}>
                        {isCorrect ? 'Правильно!' : 'Не совсем...'}
                    </h3>

                    <p className="text-lg font-bold text-foreground">{itemName}</p>

                    <p className="text-muted-foreground leading-relaxed">
                        {explanation}
                    </p>

                    {isCorrect && (
                        <div className="text-2xl font-bold text-accent">+10 очков!</div>
                    )}

                    <Button
                        onClick={onContinue}
                        className={`
              mt-2 px-8 py-6 text-lg font-bold rounded-2xl
              ${isCorrect
                                ? 'bg-accent hover:bg-accent/90 text-accent-foreground'
                                : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                            }
            `}
                    >
                        Продолжить
                    </Button>
                </div>
            </div>
        </div>
    )
}
