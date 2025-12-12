import React, { useState, useCallback } from 'react';
import Scene from './components/Scene';
import UI from './components/UI';
import { INITIAL_LEVELS } from './constants';
import { LevelData } from './types';
import { generateLevelFromPrompt } from './services/geminiService';

const App: React.FC = () => {
  const [levels, setLevels] = useState<LevelData[]>(INITIAL_LEVELS);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Key to force remount of Scene on level change to reset internal 3D state
  const sceneKey = levels[currentLevelIndex].id;

  const handleWin = useCallback(() => {
    if (!isWon) {
      setIsWon(true);
      // Optional: Sound effect could go here
    }
  }, [isWon]);

  const handleNextLevel = () => {
    setIsWon(false);
    setCurrentLevelIndex((prev) => (prev + 1) % levels.length);
  };

  const handleGenerateLevel = async (prompt: string) => {
    setIsGenerating(true);
    const newLevel = await generateLevelFromPrompt(prompt);
    
    if (newLevel) {
      setLevels(prev => [...prev, newLevel]);
      setCurrentLevelIndex(levels.length); // Jump to the new level (at the end of current array)
      setIsWon(false);
    } else {
      alert("Could not generate a level. Please check your API Key or try a simpler prompt.");
    }
    setIsGenerating(false);
  };

  return (
    <div className="w-full h-screen relative bg-gradient-to-br from-slate-100 to-indigo-50">
      <Scene 
        key={sceneKey}
        level={levels[currentLevelIndex]} 
        onWin={handleWin} 
        isWon={isWon}
      />
      <UI 
        currentLevel={levels[currentLevelIndex]}
        levelIndex={currentLevelIndex}
        isWon={isWon}
        onNextLevel={handleNextLevel}
        onGenerateLevel={handleGenerateLevel}
        isGenerating={isGenerating}
      />
    </div>
  );
};

export default App;
