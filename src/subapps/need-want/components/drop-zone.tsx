import { useDroppable } from '@dnd-kit/core'
import type { GameItem } from '../game-data'

interface DropZoneProps {
    id: 'need' | 'want'
    title: string
    icon: string
    items: GameItem[]
    isOver?: boolean
    isCorrect?: boolean | null
}

export function DropZone({ id, title, icon, items, isOver, isCorrect }: DropZoneProps) {
    const { setNodeRef } = useDroppable({
        id
    })

    const bgColor = id === 'need'
        ? 'bg-accent/20 border-accent'
        : 'bg-primary/20 border-primary'

    const headerColor = id === 'need'
        ? 'bg-accent text-accent-foreground'
        : 'bg-primary text-primary-foreground'

    return (
        <div
            ref={setNodeRef}
            className={`
        flex flex-col rounded-3xl border-3 border-dashed p-4 min-h-[300px]
        transition-all duration-300 ease-out
        ${bgColor}
        ${isOver ? 'scale-[1.02] shadow-2xl border-solid' : ''}
        ${isCorrect === true ? 'animate-pulse-success' : ''}
        ${isCorrect === false ? 'animate-shake' : ''}
      `}
        >
            <div className={`
        flex items-center justify-center gap-3 py-3 px-6 rounded-2xl mb-4
        ${headerColor}
      `}>
                <span className="text-3xl">{icon}</span>
                <h2 className="text-xl md:text-2xl font-extrabold">{title}</h2>
            </div>

            <div className="flex-1 flex flex-wrap gap-3 justify-center content-start p-2">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="flex flex-col items-center gap-1 p-3 bg-card/80 rounded-xl shadow-md animate-bounce-in"
                    >
                        <span className="text-3xl">{item.emoji}</span>
                        <span className="text-xs font-semibold text-foreground text-center">
                            {item.name}
                        </span>
                    </div>
                ))}
                {items.length === 0 && (
                    <p className="text-muted-foreground text-sm font-medium mt-8">
                        Перетащи сюда карточки
                    </p>
                )}
            </div>
        </div>
    )
}
