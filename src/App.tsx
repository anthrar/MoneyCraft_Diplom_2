import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ParentDashboard from './pages/ParentDashboard';
import WalletPage from './pages/WalletPage';
import DreamsPage from './pages/DreamsPage';
import TopicsPage from './pages/TopicsPage';
import GamesPage from './pages/GamesPage';
import QuizGame from './games/QuizGame';
import { Topic, MiniGame } from './lib/supabase';

type Page = 'home' | 'wallet' |
    'topics' | 'dreams' |
    'games' | 'quiz' |
    'pocket-money'
    ;

function AppInner() {
    const { session, loading, role } = useAuth();
    const [page, setPage] = useState<Page>('home');
    const [selectedGame, setSelectedGame] = useState<MiniGame | null>(null);
    const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4" style={{ animation: 'float 1.5s ease-in-out infinite' }}>
                        🌟
                    </div>
                    <p className="text-white font-black text-xl">Загружаем...</p>
                </div>
            </div>
        );
    }

    if (!session) return <LoginPage />;

    if (role === 'parent') return <ParentDashboard />;

    switch (page) {
        case 'wallet':
            return <WalletPage onBack={() => setPage('home')} />;
        case 'dreams':
            return <DreamsPage onBack={() => setPage('home')} />;
        case 'topics':
            return <GamesPage onBack={() => setPage('home')} />;
            return (
                <TopicsPage
                    onBack={() => setPage('home')}
                    onSelectGame={(game, topic) => {
                        setSelectedGame(game);
                        setSelectedTopic(topic);
                        setPage('quiz');
                    }}
                />
            );
        case 'games':
            return <GamesPage onBack={() => setPage('home')} />;
        case 'quiz':
            return selectedGame && selectedTopic ? (
                <QuizGame
                    game={selectedGame}
                    topic={selectedTopic}
                    onBack={() => { setPage('topics'); setSelectedGame(null); }}
                    onComplete={() => { setPage('topics'); setSelectedGame(null); }}
                />
            ) : (
                <HomePage onNavigate={setPage} />
            );
        default:
            return <HomePage onNavigate={setPage} />;
    }
}

export default function App() {
    return (
        <AuthProvider>
            <div className="max-w-md mx-auto min-h-screen relative">
                <AppInner />
            </div>
        </AuthProvider>
    );
}
