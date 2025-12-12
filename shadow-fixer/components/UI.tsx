import React, { useState } from 'react';
import { RefreshCcw, ArrowRight, Wand2, Loader2, Info } from 'lucide-react';
import { LevelData } from '../types';

interface UIProps {
  currentLevel: LevelData;
  isWon: boolean;
  onNextLevel: () => void;
  onGenerateLevel: (prompt: string) => Promise<void>;
  isGenerating: boolean;
  levelIndex: number;
}

const UI: React.FC<UIProps> = ({ 
  currentLevel, 
  isWon, 
  onNextLevel, 
  onGenerateLevel, 
  isGenerating,
  levelIndex 
}) => {
  const [prompt, setPrompt] = useState('');
  const [showGenInput, setShowGenInput] = useState(false);

  const handleSubmitGen = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerateLevel(prompt);
      setPrompt('');
      setShowGenInput(false);
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      
      {/* Header */}
      <div className="flex justify-between items-start pointer-events-auto">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Shadow Fixer</h1>
          <p className="text-slate-500 font-medium mt-1">
             Level {levelIndex + 1}: <span className="text-indigo-600">{currentLevel.name}</span>
          </p>
        </div>
        
        <div className="flex gap-2">
            <button 
                onClick={() => setShowGenInput(!showGenInput)}
                className="bg-white p-3 rounded-xl shadow-lg border border-slate-100 hover:bg-slate-50 transition-colors text-slate-700"
                title="Create with AI"
            >
                <Wand2 size={20} />
            </button>
        </div>
      </div>

      {/* AI Generation Modal/Input */}
      {showGenInput && (
        <div className="absolute top-24 left-6 right-6 md:left-auto md:right-6 md:w-80 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 pointer-events-auto animate-in fade-in slide-in-from-top-4">
            <form onSubmit={handleSubmitGen}>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                    Create Custom Level (Gemini AI)
                </label>
                <input 
                    type="text" 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. A cat, The letter Z, A Sword"
                    className="w-full bg-slate-100 border-none rounded-lg px-4 py-3 text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 mb-3"
                    disabled={isGenerating}
                />
                <button 
                    type="submit"
                    disabled={isGenerating || !prompt.trim()}
                    className="w-full bg-indigo-600 text-white font-bold py-3 rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {isGenerating ? <Loader2 className="animate-spin" size={18} /> : <Wand2 size={18} />}
                    {isGenerating ? 'Dreaming...' : 'Generate'}
                </button>
            </form>
        </div>
      )}

      {/* Hints / Tutorial */}
      {!isWon && !isGenerating && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400/30 text-center pointer-events-none select-none">
              <div className="text-6xl animate-pulse opacity-50">☝️</div>
              <p className="font-bold tracking-widest mt-4">SWIPE TO ROTATE</p>
          </div>
      )}

      {/* Win State */}
      <div className={`transition-all duration-700 transform ${isWon ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'} w-full flex justify-center pb-8`}>
        <div className="bg-white/90 backdrop-blur-xl p-6 rounded-3xl shadow-2xl border border-white/50 text-center max-w-sm pointer-events-auto">
            <h2 className="text-3xl font-bold text-indigo-600 mb-2">Perfect!</h2>
            <p className="text-slate-600 mb-6">You found the shadow.</p>
            
            <button 
                onClick={onNextLevel}
                className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-transform active:scale-95 flex items-center gap-2 mx-auto shadow-indigo-500/30 shadow-lg"
            >
                Next Puzzle <ArrowRight size={20} />
            </button>
        </div>
      </div>
      
      {/* Loading Overlay */}
      {isGenerating && (
         <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center pointer-events-auto">
             <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
             <p className="text-indigo-900 font-bold animate-pulse">Consulting the shadows...</p>
         </div>
      )}
    </div>
  );
};

export default UI;
