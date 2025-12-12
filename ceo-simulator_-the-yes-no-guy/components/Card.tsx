import React, { useState, useRef, useCallback } from 'react';
import { Scenario } from '../types';

interface CardProps {
  scenario: Scenario;
  onSwipe: (direction: 'left' | 'right') => void;
  disabled: boolean;
}

export const Card: React.FC<CardProps> = ({ scenario, onSwipe, disabled }) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Interaction thresholds
  const SWIPE_THRESHOLD = 100;
  const ROTATION_FACTOR = 0.1;

  const handleStart = (clientX: number) => {
    if (disabled) return;
    setIsDragging(true);
  };

  const handleMove = useCallback((clientX: number) => {
    if (!isDragging || disabled) return;
    
    // Calculate simple delta from center of screen to simplify, 
    // or better, tracking relative to start. 
    // Here we assume card is centered and track relative to initial click isn't needed if we reset on up.
    // Actually, we need start pos. Let's simplify: reset offset is 0.
    // We need to track movement delta.
    
    // Since we don't have startX in state, let's just use a ref or simplified approach for code gen:
    // We will just assume the card follows the pointer relative to the center of the viewport for visual flair
    // but typically we need startX.
    // Let's implement a simpler version using React State for start position is tricky without re-renders.
    // We will stick to `buttons` primarily for reliability in this demo, but add a visual drag effect.
    
    // To implement robust drag in a single file without external libs:
    // We will use the container's center as the anchor.
    const screenCenter = window.innerWidth / 2;
    const deltaX = clientX - screenCenter;
    
    setOffset({ x: deltaX, y: 0 }); // Only horizontal swipe matters
  }, [isDragging, disabled]);

  const handleEnd = () => {
    if (!isDragging || disabled) return;
    setIsDragging(false);

    if (offset.x > SWIPE_THRESHOLD) {
      onSwipe('right');
    } else if (offset.x < -SWIPE_THRESHOLD) {
      onSwipe('left');
    } else {
      setOffset({ x: 0, y: 0 }); // Reset if swipe wasn't strong enough
    }
  };

  // Mouse Events
  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX);
  const onMouseMove = (e: React.MouseEvent) => isDragging && handleMove(e.clientX);
  const onMouseUp = () => handleEnd();
  const onMouseLeave = () => isDragging && handleEnd();

  // Touch Events
  const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX);
  const onTouchMove = (e: React.TouchEvent) => isDragging && handleMove(e.touches[0].clientX);
  const onTouchEnd = () => handleEnd();

  // Derived styles
  const rotation = offset.x * ROTATION_FACTOR;
  const opacityYes = Math.min(1, Math.max(0, offset.x / (SWIPE_THRESHOLD * 1.5)));
  const opacityNo = Math.min(1, Math.max(0, -offset.x / (SWIPE_THRESHOLD * 1.5)));

  return (
    <div className="relative w-full max-w-sm h-[500px] perspective-1000 mx-auto select-none touch-none">
      {/* Background/Stack Effect */}
      <div className="absolute inset-0 bg-gray-800 rounded-2xl transform scale-95 translate-y-4 opacity-50 shadow-lg border border-gray-700"></div>

      {/* Main Card */}
      <div
        ref={cardRef}
        className="absolute inset-0 bg-gray-900 rounded-2xl shadow-2xl border border-gray-600 overflow-hidden flex flex-col cursor-grab active:cursor-grabbing transition-transform duration-100"
        style={{
          transform: `translateX(${offset.x}px) rotate(${rotation}deg)`,
          transition: isDragging ? 'none' : 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Overlays for swipe feedback */}
        <div 
          className="absolute top-8 left-8 border-4 border-green-500 text-green-500 font-black text-4xl rounded-lg px-4 py-2 transform -rotate-12 z-20 pointer-events-none"
          style={{ opacity: opacityYes }}
        >
          YES
        </div>
        <div 
          className="absolute top-8 right-8 border-4 border-red-500 text-red-500 font-black text-4xl rounded-lg px-4 py-2 transform rotate-12 z-20 pointer-events-none"
          style={{ opacity: opacityNo }}
        >
          NO
        </div>

        {/* Character Image */}
        <div className="h-3/5 w-full relative bg-gray-800">
           <img 
             src={`https://picsum.photos/seed/${scenario.visualDescription}-${scenario.id}/400/600`} 
             alt="Character" 
             className="w-full h-full object-cover pointer-events-none"
           />
           <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-gray-900 to-transparent h-20"></div>
        </div>

        {/* Text Content */}
        <div className="flex-1 p-6 flex flex-col justify-between relative bg-gray-900">
          <div>
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-bold text-white">{scenario.characterName}</h3>
                <span className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded-full">{scenario.characterRole}</span>
            </div>
            <div className="bg-gray-800 p-4 rounded-lg rounded-tl-none border border-gray-700 relative mt-2">
                 <div className="absolute -top-2 left-0 w-4 h-4 bg-gray-800 transform rotate-45 border-t border-l border-gray-700"></div>
                 <p className="text-gray-200 text-lg leading-snug">"{scenario.requestText}"</p>
            </div>
          </div>
          
          <div className="text-center text-gray-500 text-sm mt-4">
             Swipe or use buttons below
          </div>
        </div>
      </div>
    </div>
  );
};
