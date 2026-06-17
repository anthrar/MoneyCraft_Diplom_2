'use client'

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import type { GameItem } from '../game-data'

interface ItemCardProps {
    item: GameItem
    isDragging?: boolean
}

export function ItemCard({ item, isDragging }: ItemCardProps) {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: item.id,
        data: item
    })

    const style = {
        transform: CSS.Translate.toString(transform),
    }

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...listeners}
            {...attributes}
            className={`
        flex flex-col items-center justify-center gap-2 p-4 
        bg-card rounded-2xl border-2 border-border
        shadow-lg cursor-grab active:cursor-grabbing
        transition-all duration-200 hover:scale-105 hover:shadow-xl
        select-none touch-none
        ${isDragging ? 'opacity-50 scale-110 rotate-3' : 'animate-bounce-in'}
        min-w-[140px] min-h-[140px]
      `}
        >
            <span className="text-5xl drop-shadow-sm">{item.emoji}</span>
            <span className="text-sm font-bold text-foreground text-center leading-tight">
                {item.name}
            </span>
        </div>
    )
}
