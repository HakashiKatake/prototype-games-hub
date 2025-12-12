import React, { useState } from 'react';
import { PlayerState, UpgradeStats } from '../types';
import { getUpgradeCost, getPlayerStats, UPGRADE_COST_BASE } from '../constants';
import { Wind, Briefcase, Zap, Move, Coins, Lock, ChevronUp, ShoppingCart, X } from 'lucide-react';

interface UIProps {
  playerState: PlayerState;
  upgrades: UpgradeStats;
  onUpgrade: (type: keyof UpgradeStats) => void;
}

const UIOverlay: React.FC<UIProps> = ({ playerState, upgrades, onUpgrade }) => {
  const [isShopOpen, setIsShopOpen] = useState(false);
  const derivedStats = getPlayerStats(upgrades);

  const formatMoney = (amount: number) => {
    return amount >= 1000 ? `$${(amount / 1000).toFixed(1)}k` : `$${amount}`;
  };

  const loadPercentage = Math.min(100, (playerState.currentLoad / derivedStats.maxLoad) * 100);
  const isFull = playerState.currentLoad >= derivedStats.maxLoad;

  const UpgradeButton = ({ 
    type, 
    level, 
    baseCost, 
    icon: Icon, 
    label,
    desc 
  }: { 
    type: keyof UpgradeStats; 
    level: number; 
    baseCost: number; 
    icon: any; 
    label: string; 
    desc: string;
  }) => {
    const cost = getUpgradeCost(level, baseCost);
    const canAfford = playerState.cash >= cost;

    return (
      <button
        onClick={() => onUpgrade(type)}
        disabled={!canAfford}
        className={`relative w-full p-4 rounded-xl flex items-center justify-between border-b-4 transition-all
          ${canAfford 
            ? 'bg-white text-slate-800 border-slate-200 active:border-b-0 active:translate-y-1' 
            : 'bg-slate-700 text-slate-400 border-slate-800 cursor-not-allowed opacity-80'}`}
      >
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-lg ${canAfford ? 'bg-blue-100 text-blue-600' : 'bg-slate-800'}`}>
            <Icon size={24} />
          </div>
          <div className="text-left">
            <div className="font-bold text-lg leading-none mb-1">{label} <span className="text-xs font-normal opacity-60">Lvl {level}</span></div>
            <div className="text-xs opacity-70">{desc}</div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <div className={`font-bold ${canAfford ? 'text-green-600' : 'text-slate-500'}`}>
             ${cost}
          </div>
        </div>
      </button>
    );
  };

  return (
    <>
      {/* Top HUD */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start pointer-events-none z-30">
        
        {/* Money Badge */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700 text-white px-4 py-2 rounded-full flex items-center gap-2 shadow-lg animate-in slide-in-from-top duration-300">
          <Coins className="text-yellow-400 fill-yellow-400" size={20} />
          <span className="font-bold text-xl font-mono tracking-wide">{formatMoney(playerState.cash)}</span>
        </div>

        {/* Bag Status */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          <div className={`transition-all duration-300 ${isFull ? 'animate-bounce' : ''}`}>
             <div className={`bg-slate-900/80 backdrop-blur-md border ${isFull ? 'border-red-500' : 'border-slate-700'} p-3 rounded-2xl shadow-xl w-48`}>
               <div className="flex justify-between items-center mb-1 text-sm font-semibold text-slate-300">
                 <span>Vacuum Bag</span>
                 <span className={isFull ? 'text-red-400' : 'text-blue-400'}>
                    {playerState.currentLoad}/{derivedStats.maxLoad}
                 </span>
               </div>
               <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden">
                 <div 
                   className={`h-full transition-all duration-300 ${isFull ? 'bg-red-500' : 'bg-blue-500'}`}
                   style={{ width: `${loadPercentage}%` }}
                 />
               </div>
               {isFull && <div className="text-center text-red-400 text-xs font-bold mt-1 uppercase tracking-wider">Bag Full!</div>}
             </div>
          </div>
        </div>
      </div>

      {/* Upgrade Toggle Button */}
      <div className="absolute bottom-6 right-6 z-30 pointer-events-auto">
         <button 
           onClick={() => setIsShopOpen(true)}
           className="bg-blue-600 hover:bg-blue-500 text-white p-4 rounded-full shadow-lg shadow-blue-600/40 transition-transform active:scale-90 flex items-center justify-center"
         >
            <ShoppingCart size={28} />
            {/* Notification dot if can afford cheapest upgrade */}
            {playerState.cash >= 50 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 rounded-full border-2 border-slate-900"></span>
            )}
         </button>
      </div>

      {/* Shop Modal */}
      {isShopOpen && (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center pointer-events-auto animate-in fade-in duration-200">
          <div className="bg-slate-900 w-full sm:w-[480px] max-h-[90vh] sm:rounded-3xl rounded-t-3xl border-t border-slate-700 flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Zap className="text-yellow-400" /> Workshop
                </h2>
                <p className="text-slate-400 text-sm">Improve your vacuum cleaner</p>
              </div>
              <button 
                onClick={() => setIsShopOpen(false)}
                className="bg-slate-800 p-2 rounded-full hover:bg-slate-700 transition-colors"
              >
                <X size={24} className="text-slate-300" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4 overflow-y-auto">
               <UpgradeButton 
                 type="powerLevel"
                 level={upgrades.powerLevel}
                 baseCost={UPGRADE_COST_BASE.power}
                 icon={Wind}
                 label="Suction Power"
                 desc="Suck up items faster"
               />
               
               <UpgradeButton 
                 type="rangeLevel"
                 level={upgrades.rangeLevel}
                 baseCost={UPGRADE_COST_BASE.range}
                 icon={Move}
                 label="Range"
                 desc="Grab items from further away"
               />

               <UpgradeButton 
                 type="capacityLevel"
                 level={upgrades.capacityLevel}
                 baseCost={UPGRADE_COST_BASE.capacity}
                 icon={Briefcase}
                 label="Bag Capacity"
                 desc="Carry more junk"
               />

               <UpgradeButton 
                 type="speedLevel"
                 level={upgrades.speedLevel}
                 baseCost={UPGRADE_COST_BASE.speed}
                 icon={ChevronUp}
                 label="Move Speed"
                 desc="Run faster"
               />
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UIOverlay;