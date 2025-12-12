import React, { useState, useEffect, useCallback } from 'react';
import { generateScenario } from './services/geminiService';
import { GameState, Scenario, INITIAL_STATE, MeterChanges } from './types';
import { Dashboard } from './components/Meters';
import { Card } from './components/Card';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [nextScenario, setNextScenario] = useState<Scenario | null>(null); // Preload buffer
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ changes: MeterChanges, visible: boolean }>({ changes: {money:0, happiness:0, reputation:0}, visible: false });

  // Preload next scenario
  const preloadNext = useCallback(async (day: number) => {
    const scenario = await generateScenario(day + 1);
    setNextScenario(scenario);
  }, []);

  // Initialize Game
  const startGame = async () => {
    setGameState({ ...INITIAL_STATE, status: 'LOADING' });
    setLoading(true);
    const scenario = await generateScenario(1);
    setCurrentScenario(scenario);
    setGameState({ ...INITIAL_STATE, status: 'PLAYING', daysSurvived: 1 });
    setLoading(false);
    preloadNext(1);
  };

  // Handle Swipe/Decision
  const handleDecision = (choice: 'yes' | 'no') => {
    if (!currentScenario) return;

    const effects = choice === 'yes' ? currentScenario.yesEffect : currentScenario.noEffect;
    
    // Show visual feedback
    setFeedback({ changes: effects, visible: true });
    
    // Hide feedback after animation
    setTimeout(() => {
        setFeedback(prev => ({ ...prev, visible: false }));
    }, 1000);

    // Update State
    setGameState(prev => {
      const newMoney = prev.money + effects.money;
      const newHappiness = prev.happiness + effects.happiness;
      const newReputation = prev.reputation + effects.reputation;
      const newDays = prev.daysSurvived + 1;

      // Check Game Over
      if (newMoney <= 0 || newHappiness <= 0 || newReputation <= 0) {
        let reason = "You were fired.";
        if (newMoney <= 0) reason = "The company went bankrupt. You are destitute.";
        else if (newHappiness <= 0) reason = "The employees revolted. Your office is on fire.";
        else if (newReputation <= 0) reason = "The public hates you. You were cancelled on every platform.";

        return {
          ...prev,
          money: newMoney,
          happiness: newHappiness,
          reputation: newReputation,
          status: 'GAMEOVER',
          gameOverReason: reason
        };
      }

      return {
        ...prev,
        money: newMoney,
        happiness: newHappiness,
        reputation: newReputation,
        daysSurvived: newDays
      };
    });

    // Advance Scenario
    if (gameState.status !== 'GAMEOVER') {
        transitionToNextCard();
    }
  };

  const transitionToNextCard = () => {
      setLoading(true);
      
      // Artificial delay for better UX rhythm
      setTimeout(() => {
          if (nextScenario) {
              setCurrentScenario(nextScenario);
              setNextScenario(null);
              // Trigger preload for the one after
              preloadNext(gameState.daysSurvived + 1);
          } else {
              // Fallback if preload wasn't ready (rare)
              generateScenario(gameState.daysSurvived + 1).then(s => {
                  setCurrentScenario(s);
                  preloadNext(gameState.daysSurvived + 1);
              });
          }
          setLoading(false);
      }, 300);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* floating particles effect background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
            <div className="absolute top-40 -right-20 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-20 left-20 w-64 h-64 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
        </div>

      {gameState.status === 'MENU' && (
        <div className="text-center z-10 max-w-lg">
          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-600 mb-6 drop-shadow-lg">
            CEO<br/>SIMULATOR
          </h1>
          <p className="text-xl text-gray-300 mb-8 font-light">
            The Yes/No Guy
          </p>
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-2xl mb-8 text-left space-y-2">
            <p>📋 <strong>Goal:</strong> Don't get fired.</p>
            <p>⚖️ <strong>Balance:</strong> Money, Morale, Reputation.</p>
            <p>👈 <strong>Swipe Left:</strong> REJECT (No)</p>
            <p>👉 <strong>Swipe Right:</strong> APPROVE (Yes)</p>
          </div>
          <button
            onClick={startGame}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-full text-xl shadow-lg hover:shadow-blue-500/50 transform hover:scale-105 transition-all"
          >
            BECOME CEO
          </button>
        </div>
      )}

      {gameState.status === 'PLAYING' && (
        <div className="w-full max-w-md z-10 flex flex-col h-full max-h-[900px]">
          <Dashboard state={gameState} />
          
          <div className="flex-1 relative flex items-center justify-center">
            {/* Feedback Popups */}
            {feedback.visible && (
                <div className="absolute top-0 z-50 flex gap-4 w-full justify-center pointer-events-none animate-bounce">
                     {feedback.changes.money !== 0 && <span className={`text-xl font-bold ${feedback.changes.money > 0 ? 'text-green-400' : 'text-red-400'}`}>${feedback.changes.money > 0 ? '+' : ''}{feedback.changes.money}</span>}
                     {feedback.changes.happiness !== 0 && <span className={`text-xl font-bold ${feedback.changes.happiness > 0 ? 'text-blue-400' : 'text-red-400'}`}>😊{feedback.changes.happiness > 0 ? '+' : ''}{feedback.changes.happiness}</span>}
                     {feedback.changes.reputation !== 0 && <span className={`text-xl font-bold ${feedback.changes.reputation > 0 ? 'text-purple-400' : 'text-red-400'}`}>📢{feedback.changes.reputation > 0 ? '+' : ''}{feedback.changes.reputation}</span>}
                </div>
            )}

            {currentScenario && !loading ? (
              <Card 
                scenario={currentScenario} 
                onSwipe={(dir) => handleDecision(dir === 'left' ? 'no' : 'yes')}
                disabled={feedback.visible} // Disable input during feedback animation
              />
            ) : (
               <div className="animate-pulse flex flex-col items-center">
                   <div className="w-64 h-96 bg-gray-800 rounded-2xl"></div>
                   <p className="mt-4 text-gray-400">Next weirdo approaching...</p>
               </div>
            )}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <button
              onClick={() => handleDecision('no')}
              disabled={loading || feedback.visible}
              className="flex items-center justify-center gap-2 p-4 bg-gray-800 border-2 border-red-500/50 text-red-500 rounded-xl font-bold hover:bg-red-500 hover:text-white transition-all active:scale-95 disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              REJECT
            </button>
            <button
              onClick={() => handleDecision('yes')}
              disabled={loading || feedback.visible}
              className="flex items-center justify-center gap-2 p-4 bg-gray-800 border-2 border-green-500/50 text-green-500 rounded-xl font-bold hover:bg-green-500 hover:text-white transition-all active:scale-95 disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              APPROVE
            </button>
          </div>
        </div>
      )}

      {gameState.status === 'GAMEOVER' && (
        <div className="text-center z-20 max-w-lg bg-gray-900/90 p-8 rounded-2xl border border-gray-700 backdrop-blur-sm shadow-2xl">
          <h2 className="text-5xl font-bold text-red-500 mb-2">YOU'RE FIRED!</h2>
          <p className="text-gray-400 italic mb-6">"{gameState.gameOverReason}"</p>
          
          <div className="bg-gray-800 p-6 rounded-lg mb-8">
              <p className="text-sm text-gray-500 uppercase tracking-widest">Tenure</p>
              <p className="text-4xl font-mono font-bold text-white">{gameState.daysSurvived} Days</p>
          </div>
          
          <button
            onClick={() => setGameState({ ...INITIAL_STATE, status: 'MENU' })}
            className="w-full px-8 py-4 bg-white text-black font-bold rounded-full text-xl hover:bg-gray-200 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}

      {gameState.status === 'LOADING' && (
        <div className="z-10 flex flex-col items-center">
             <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-gray-400 animate-pulse">Consulting the Board...</p>
        </div>
      )}
    </div>
  );
};

export default App;
