import React from 'react';
import { JELLY_COLOR_BASE, JELLY_COLOR_HIGHLIGHT } from '../constants';

interface JellyProps {
  width: number;
  height: number;
  isDead: boolean;
}

export const Jelly: React.FC<JellyProps> = ({ width, height, isDead }) => {
  // Calculate border radius based on deformation to sell the "soft body" effect
  // More squashed (wider) = rounder corners on sides
  // More stretched (taller) = rounder corners on top/bottom
  
  const aspectRatio = width / height;
  
  // Dynamic border radius
  // If ratio > 1 (Squished), we want huge side curves.
  // If ratio < 1 (Stretched), we want huge top/bottom curves.
  
  const borderRadius = aspectRatio > 1 
    ? `${height * 0.5}px ${height * 0.5}px ${height * 0.4}px ${height * 0.4}px` // Squish: Pill shape horizontal
    : `${width * 0.4}px ${width * 0.4}px ${width * 0.2}px ${width * 0.2}px`; // Stretch: Pill shape vertical-ish
    
  const faceScale = Math.min(width, height) / 80;

  return (
    <div
      className="relative transition-colors duration-200"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: isDead ? '#64748b' : JELLY_COLOR_BASE,
        borderRadius: borderRadius,
        boxShadow: `inset 10px 10px 20px ${JELLY_COLOR_HIGHLIGHT}40, inset -10px -20px 20px rgba(0,0,0,0.2), 0px 10px 20px rgba(0,0,0,0.3)`
      }}
    >
      {/* Glossy Reflection for "Wet" look */}
      <div 
        className="absolute top-2 left-2 rounded-full bg-white opacity-40 blur-[2px]"
        style={{
          width: `${width * 0.3}px`,
          height: `${height * 0.2}px`,
        }}
      />

      {/* Eyes */}
      <div 
        className="absolute flex justify-between items-center"
        style={{
            top: '30%',
            left: '50%',
            width: '60%',
            transform: 'translateX(-50%)',
            height: '20%'
        }}
      >
        {/* Left Eye */}
        <div className="relative bg-white rounded-full overflow-hidden" style={{ width: 24 * faceScale, height: 24 * faceScale }}>
             <div className="absolute bg-black rounded-full top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" style={{ width: 10 * faceScale, height: 10 * faceScale }} />
             {isDead && <div className="absolute inset-0 bg-black/50 rotate-45 transform scale-150 origin-center" style={{clipPath: 'polygon(20% 0%, 0% 20%, 30% 50%, 0% 80%, 20% 100%, 50% 70%, 80% 100%, 100% 80%, 70% 50%, 100% 20%, 80% 0%, 50% 30%)'}} />}
        </div>
        
        {/* Right Eye */}
        <div className="relative bg-white rounded-full overflow-hidden" style={{ width: 24 * faceScale, height: 24 * faceScale }}>
             <div className="absolute bg-black rounded-full top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" style={{ width: 10 * faceScale, height: 10 * faceScale }} />
             {isDead && <div className="absolute inset-0 bg-black/50 rotate-45 transform scale-150 origin-center" style={{clipPath: 'polygon(20% 0%, 0% 20%, 30% 50%, 0% 80%, 20% 100%, 50% 70%, 80% 100%, 100% 80%, 70% 50%, 100% 20%, 80% 0%, 50% 30%)'}} />}
        </div>
      </div>

      {/* Mouth */}
      <div 
        className="absolute bg-black/20 rounded-full"
        style={{
            bottom: '20%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: isDead ? `${10 * faceScale}px` : `${16 * faceScale}px`,
            height: isDead ? `${10 * faceScale}px` : `${6 * faceScale}px`,
            borderRadius: isDead ? '50%' : '10px'
        }}
      />
    </div>
  );
};
