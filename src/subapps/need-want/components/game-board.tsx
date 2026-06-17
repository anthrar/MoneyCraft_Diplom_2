import { useState, useCallback, useEffect } from 'react'
import {
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    MouseSensor,
    TouchSensor,
    useSensor,
    useSensors,
    pointerWithin,
} from '@dnd-kit/core'
import { ItemCard } from './item-card'
import { DropZone } from './drop-zone'
import { FeedbackModal } from './feedback-modal'
import { GameComplete } from './game-complete'
import { getRandomItems, type GameItem } from '../game-data'

const ITEMS_PER_GAME = 8

interface GameState {
    availableItems: GameItem[]
    needItems: GameItem[]
    wantItems: GameItem[]
    score: number
    streak: number
    completed: number
}

type Props = {
    onComplete: (coins: number) => void
}

export function GameBoard({ onComplete }: Props) {
    const [gameState, setGameState] = useState<GameState>({
        availableItems: [],
        needItems: [],
        wantItems: [],
        score: 0,
        streak: 0,
        completed: 0
    })

    const [activeItem, setActiveItem] = useState<GameItem | null>(null)
    const [feedback, setFeedback] = useState<{
        isCorrect: boolean
        item: GameItem
    } | null>(null)
    const [overZone, setOverZone] = useState<'need' | 'want' | null>(null)
    const [zoneCorrect, setZoneCorrect] = useState<{
        need: boolean | null
        want: boolean | null
    }>({ need: null, want: null })
    const [isGameComplete, setIsGameComplete] = useState(false)

    const initGame = useCallback(() => {
        const items = getRandomItems(ITEMS_PER_GAME)
        setGameState({
            availableItems: items,
            needItems: [],
            wantItems: [],
            score: 0,
            streak: 0,
            completed: 0
        })
        setIsGameComplete(false)
        setFeedback(null)
    }, [])

    useEffect(() => {
        initGame()
    }, [initGame])

    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: {
                distance: 10,
            },
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 100,
                tolerance: 5,
            },
        })
    )

    const handleDragStart = (event: DragStartEvent) => {
        const item = gameState.availableItems.find(i => i.id === event.active.id)
        if (item) {
            setActiveItem(item)
        }
    }

    const handleDragOver = (event: { over: { id: string | number } | null }) => {
        if (event.over?.id === 'need' || event.over?.id === 'want') {
            setOverZone(event.over.id as 'need' | 'want')
        } else {
            setOverZone(null)
        }
    }

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveItem(null)
        setOverZone(null)

        const { active, over } = event
        if (!over) return

        const dropZone = over.id as 'need' | 'want'
        if (dropZone !== 'need' && dropZone !== 'want') return

        const item = gameState.availableItems.find(i => i.id === active.id)
        if (!item) return

        const isCorrect = item.category === dropZone

        // Show zone feedback
        setZoneCorrect(prev => ({ ...prev, [dropZone]: isCorrect }))
        setTimeout(() => {
            setZoneCorrect({ need: null, want: null })
        }, 500)

        // Update game state
        setGameState(prev => {
            const newAvailable = prev.availableItems.filter(i => i.id !== item.id)
            const newCompleted = prev.completed + 1

            return {
                ...prev,
                availableItems: newAvailable,
                needItems: dropZone === 'need' ? [...prev.needItems, item] : prev.needItems,
                wantItems: dropZone === 'want' ? [...prev.wantItems, item] : prev.wantItems,
                score: isCorrect ? prev.score + 10 : prev.score,
                streak: isCorrect ? prev.streak + 1 : 0,
                completed: newCompleted
            }
        })

        // Show feedback
        setFeedback({ isCorrect, item })
    }

    const handleContinueFeedback = () => {
        setFeedback(null)

        // Check if game is complete (availableItems will be empty)
        if (gameState.availableItems.length === 0) {
            setIsGameComplete(true)
        }
    }

    return (
        <div className="min-h-screen p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl md:text-5xl font-extrabold text-foreground mb-2">
                        🎯 Хочу vs Надо
                    </h1>
                    <p className="text-muted-foreground text-lg">
                        Перетащи карточки в правильные колонки!
                    </p>
                </div>

                {/* Score Display */}
                <div className="flex items-center justify-center gap-6 flex-wrap mb-8">
                    <div className="flex items-center gap-2 bg-card px-5 py-3 rounded-2xl shadow-lg border-2 border-border">
                        <span className="text-2xl">⭐</span>
                        <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground font-medium">Очки</span>
                            <span className="text-2xl font-extrabold text-foreground">{gameState.score}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 bg-card px-5 py-3 rounded-2xl shadow-lg border-2 border-border">
                        <span className="text-2xl">📊</span>
                        <div className="flex flex-col">
                            <span className="text-xs text-muted-foreground font-medium">Прогресс</span>
                            <span className="text-2xl font-extrabold text-foreground">
                                {gameState.completed} / {ITEMS_PER_GAME}
                            </span>
                        </div>
                    </div>

                    {gameState.streak >= 2 && (
                        <div className="flex items-center gap-2 bg-primary/20 px-5 py-3 rounded-2xl shadow-lg border-2 border-primary animate-bounce-in">
                            <span className="text-2xl">🔥</span>
                            <div className="flex flex-col">
                                <span className="text-xs text-primary font-medium">Серия</span>
                                <span className="text-2xl font-extrabold text-primary">{gameState.streak}</span>
                            </div>
                        </div>
                    )}
                </div>

                <DndContext
                    sensors={sensors}
                    collisionDetection={pointerWithin}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                >
                    {/* Available Items */}
                    <div className="mb-8">
                        <div className="flex flex-wrap gap-4 justify-center p-4 bg-card/50 rounded-3xl border-2 border-dashed border-border min-h-[180px] items-center">
                            {gameState.availableItems.length > 0 ? (
                                gameState.availableItems.map((item) => (
                                    <ItemCard
                                        key={item.id}
                                        item={item}
                                        isDragging={activeItem?.id === item.id}
                                    />
                                ))
                            ) : (
                                <p className="text-muted-foreground text-lg font-medium">
                                    Все карточки распределены!
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Drop Zones */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <DropZone
                            id="need"
                            title="Надо"
                            icon="✅"
                            items={gameState.needItems}
                            isOver={overZone === 'need'}
                            isCorrect={zoneCorrect.need}
                        />
                        <DropZone
                            id="want"
                            title="Хочу"
                            icon="💫"
                            items={gameState.wantItems}
                            isOver={overZone === 'want'}
                            isCorrect={zoneCorrect.want}
                        />
                    </div>

                    {/* Drag Overlay */}
                    <DragOverlay>
                        {activeItem ? (
                            <div className="flex flex-col items-center justify-center gap-2 p-4 bg-card rounded-2xl border-2 border-primary shadow-2xl min-w-[140px] min-h-[140px] rotate-6 scale-110">
                                <span className="text-5xl drop-shadow-sm">{activeItem.emoji}</span>
                                <span className="text-sm font-bold text-foreground text-center leading-tight">
                                    {activeItem.name}
                                </span>
                            </div>
                        ) : null}
                    </DragOverlay>
                </DndContext>

                {/* Tip Section */}
                <div className="mt-8 text-center">
                    <div className="inline-flex items-center gap-2 bg-secondary/10 px-6 py-3 rounded-2xl">
                        <span className="text-xl">💡</span>
                        <span className="text-sm text-muted-foreground">
                            <strong>Подсказка:</strong> Надо — это то, без чего нельзя обойтись. Хочу — это приятные, но не обязательные вещи.
                        </span>
                    </div>
                </div>
            </div>

            {/* Feedback Modal */}
            {feedback && (
                <FeedbackModal
                    isCorrect={feedback.isCorrect}
                    itemName={feedback.item.name}
                    explanation={feedback.item.explanation}
                    onContinue={handleContinueFeedback}
                />
            )}

            {/* Game Complete Modal */}
            {isGameComplete && (
                <GameComplete
                    score={gameState.score}
                    total={ITEMS_PER_GAME}
                    onPlayAgain={initGame}
                />
            )}
        </div>
    )
}
