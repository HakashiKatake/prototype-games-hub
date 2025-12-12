import React from 'react';
import { GameState } from '../types';

interface MeterProps {
  label: string;
  value: number;
  color: string;
  icon: string;
}

const Meter: React.FC<MeterProps> = ({ label, value, color, icon }) => (
  <div className="flex flex-col w-full px-1">
    <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-1 text-gray-400">
      <span className="flex items-center gap-1">{icon} {label}</span>
      <span>{value}%</span>
    </div>
    <div className="h-4 bg-gray-700 rounded-full overflow-hidden border border-gray-600 relative">
      <div
        className={`h-full transition-all duration-500 ease-out ${color}`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
      {/* Warning flash overlay if low */}
      {value <= 20 && (
        <div className="absolute inset-0 bg-red-500 opacity-20 animate-pulse"></div>
      )}
    </div>
  </div>
);

export const Dashboard: React.FC<{ state: GameState }> = ({ state }) => {
  return (
    <div className="w-full max-w-md mx-auto p-4 bg-gray-800 rounded-xl shadow-xl border border-gray-700 mb-6">
      <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
         <h2 className="text-xl font-bold text-white">CEO DASHBOARD</h2>
         <span className="text-sm bg-gray-900 px-3 py-1 rounded text-yellow-400 font-mono">
            Day {state.daysSurvived}
         </span>
      </div>
      
      <div className="flex gap-2 justify-between">
        <Meter 
          label="Money" 
          value={state.money} 
          color={state.money < 30 ? "bg-red-500" : "bg-green-500"} 
          icon="💰"
        />
        <Meter 
          label="Morale" 
          value={state.happiness} 
          color={state.happiness < 30 ? "bg-red-500" : "bg-blue-500"} 
          icon="😊"
        />
        <Meter 
          label="Rep" 
          value={state.reputation} 
          color={state.reputation < 30 ? "bg-red-500" : "bg-purple-500"} 
          icon="📢"
        />
      </div>
    </div>
  );
};
