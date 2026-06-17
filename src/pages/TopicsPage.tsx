import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase, Topic, MiniGame, GameProgress } from '../lib/supabase';
import CharacterAvatar from '../components/CharacterAvatar';
import { ArrowLeft, Star } from 'lucide-react';

type TopicsPageProps = { onBack: () => void; onSelectGame: (game: MiniGame, topic: Topic) => void };

type GameWithProgress = MiniGame & { progress?: GameProgress };

export default function TopicsPage({ onBack, onSelectGame }: TopicsPageProps) {
    const { kidProfile } = useAuth();
    const [topics, setTopics] = useState<Topic[]>([]);
    const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
    const [games, setGames] = useState<GameWithProgress[]>([]);
    const [loading, setLoading] = useState(true);
    const [_, setProgressMap] = useState<Record<string, GameProgress>>({});

    useEffect(() => {
        const fetchTopics = async () => {
            const { data } = await supabase.from('topics').select('*').order('order');
            setTopics(data || []);
            setLoading(false);
        };
        fetchTopics();
    }, []);

    const fetchProgress = useCallback(async () => {
        if (!kidProfile || !selectedTopic) return;

        const { data: gamesData } = await supabase
            .from('mini_games')
            .select('*')
            .eq('topic_id', selectedTopic.id)
            .order('order');

        if (gamesData) {
            const { data: allProgress } = await supabase
                .from('game_progress')
                .select('*')
                .eq('kid_id', kidProfile.id);

            const pMap: Record<string, GameProgress> = {};
            if (allProgress) {
                for (const p of allProgress) {
                    pMap[p.game_id] = p;
                }
            }
            setProgressMap(pMap);

            const withProgress = gamesData.map(game => ({
                ...game,
                progress: pMap[game.id],
            }));
            setGames(withProgress);
        }
    }, [kidProfile, selectedTopic]);

    useEffect(() => {
        fetchProgress();
    }, [fetchProgress]);

    if (selectedTopic) {
        const completedGames = games.filter(g => g.progress?.completed).length;
        const totalStars = games.reduce((sum, g) => sum + (g.progress?.stars || 0), 0);
        const maxStars = games.length * 3;

        return (
            <div className="min-h-screen bg-gradient-to-br from-green-300 via-teal-200 to-emerald-300 p-4">
                <header className="flex items-center gap-3 mb-5 pt-2">
                    <button onClick={() => setSelectedTopic(null)} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
                        <ArrowLeft size={20} className="text-gray-600" />
                    </button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-black text-gray-800">{selectedTopic.title}</h1>
                        <p className="text-sm text-gray-500">{completedGames}/{games.length} пройдено</p>
                    </div>
                    <div className="bg-white rounded-xl px-3 py-2 shadow-md flex items-center gap-1">
                        <Star size={14} className="text-yellow-500 fill-yellow-400" />
                        <span className="font-black text-gray-700 text-sm">{totalStars}/{maxStars}</span>
                    </div>
                </header>

                <CharacterAvatar
                    message={completedGames === games.length
                        ? `Поздравляю! Ты прошёл все игры в этом разделе! Ты настоящий молодец!`
                        : `Здесь живут игры обо всём на свете! Выбирай и начинай учиться! ${completedGames}/${games.length} уже пройдено!`}
                    mood={completedGames === games.length ? 'proud' : 'happy'}
                />

                {/* Game chain */}
                <div className="space-y-3">
                    {games.map((game, idx) => {
                        const isCompleted = game.progress?.completed;
                        const gameStars = game.progress?.stars || 0;
                        const prevCompleted = idx === 0 || games[idx - 1]?.progress?.completed;
                        const isLocked = !prevCompleted && !isCompleted;

                        return (
                            <button
                                key={game.id}
                                onClick={() => {
                                    if (!isLocked) onSelectGame(game, selectedTopic);
                                }}
                                disabled={isLocked}
                                className={`w-full rounded-2xl shadow-lg p-5 flex items-center gap-4 transition-all active:scale-95 ${isLocked
                                        ? 'bg-gray-200 opacity-60 cursor-not-allowed'
                                        : isCompleted
                                            ? 'bg-white border-2 border-green-200'
                                            : 'bg-white border-2 border-blue-200 hover:shadow-xl'
                                    }`}
                            >
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${isCompleted ? 'bg-green-400' : isLocked ? 'bg-gray-300' : 'bg-gradient-to-br from-blue-400 to-cyan-500'
                                    }`}>
                                    {isCompleted ? '✅' : isLocked ? '🔒' : ['🎮', '🧩', '📝', '🎯', '✏️'][idx % 5]}
                                </div>
                                <div className="flex-1 text-left">
                                    <h4 className={`font-black ${isLocked ? 'text-gray-400' : 'text-gray-800'}`}>{game.title}</h4>
                                    <p className={`text-xs ${isLocked ? 'text-gray-400' : 'text-gray-500'}`}>{game.description}</p>
                                </div>
                                {isCompleted && (
                                    <div className="flex items-center gap-0.5">
                                        {Array.from({ length: 3 }).map((_, i) => (
                                            <Star key={i} size={14} className={i < gameStars ? 'text-yellow-500 fill-yellow-400' : 'text-gray-300'} />
                                        ))}
                                    </div>
                                )}
                                {!isCompleted && !isLocked && (
                                    <div className="text-blue-400 text-2xl font-black">›</div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    // Topic selection view
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-300 via-cyan-200 to-sky-300 p-4">
            <header className="flex items-center gap-3 mb-5 pt-2">
                <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
                    <ArrowLeft size={20} className="text-gray-600" />
                </button>
                <h1 className="text-2xl font-black text-gray-800">Разделы обучения</h1>
            </header>

            <CharacterAvatar message="Выбери любой раздел —每个里面 есть классные игры! Я буду рядом и помогу тебе!" mood="excited" />

            {loading ? (
                <div className="text-center py-12 text-gray-500 font-semibold">Загружаем разделы...</div>
            ) : (
                <div className="space-y-3">
                    {topics.map((topic) => (
                        <button
                            key={topic.id}
                            onClick={() => setSelectedTopic(topic)}
                            className="w-full bg-white rounded-3xl shadow-lg p-5 flex items-center gap-4 hover:shadow-xl transition-all active:scale-95"
                        >
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-500 flex items-center justify-center text-3xl shadow-md flex-shrink-0">
                                {topic.icon}
                            </div>
                            <div className="flex-1 text-left">
                                <h3 className="text-lg font-black text-gray-800">{topic.title}</h3>
                                <p className="text-sm text-gray-500">{topic.description}</p>
                            </div>
                            <div className="text-gray-300 text-2xl font-black">›</div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
