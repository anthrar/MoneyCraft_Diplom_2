import { useState } from 'react';
import { GameState } from './types';
import { createInitialState } from './gameLogic';
import { IntroScreen } from './components/IntroScreen';
import { PlayingScreen } from './components/PlayingScreen';
import { ArrowLeft } from 'lucide-react';

type Props = { onBack: () => void; onComplete: (coins: number) => void };

function App({ onBack, onComplete }: Props) {
    const [gameState, setGameState] = useState<GameState | null>(null);
    return <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <header className="bg-gradient-to-br from-blue-400 via-cyan-300 to-sky-400 flex items-center justify-between mb-4 pt-2 pb-2">
            <button onClick={onBack} className="w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center">
                <ArrowLeft size={20} className="text-gray-600" />
            </button>
            <h1 className="text-xl font-black text-white drop-shadow">Инвестиции</h1>
        </header>
        {(() => {
            if (!gameState) {
                return <IntroScreen onStart={() => setGameState(createInitialState())} />;
            }
            return <PlayingScreen initialState={gameState} onComplete={onComplete} />;
        })()}
    </div>;
}

export default App;
