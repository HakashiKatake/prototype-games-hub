import React, { useEffect, useRef, useState } from 'react';
import { Vector2 } from '../types';

interface JoystickProps {
  onMove: (vector: Vector2) => void;
  onStop: () => void;
}

const Joystick: React.FC<JoystickProps> = ({ onMove, onStop }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [origin, setOrigin] = useState<Vector2 | null>(null);
  const [position, setPosition] = useState<Vector2>({ x: 0, y: 0 });

  const RADIUS = 50;

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault(); // Prevent scrolling
      const touch = e.touches[0];
      setOrigin({ x: touch.clientX, y: touch.clientY });
      setPosition({ x: 0, y: 0 });
      setActive(true);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!active || !origin) return;
      e.preventDefault();
      const touch = e.touches[0];
      
      const dx = touch.clientX - origin.x;
      const dy = touch.clientY - origin.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      const clampedDistance = Math.min(distance, RADIUS);
      const x = Math.cos(angle) * clampedDistance;
      const y = Math.sin(angle) * clampedDistance;

      setPosition({ x, y });
      
      // Normalize output -1 to 1
      onMove({ 
        x: x / RADIUS, 
        y: y / RADIUS 
      });
    };

    const handleTouchEnd = () => {
      setActive(false);
      setOrigin(null);
      setPosition({ x: 0, y: 0 });
      onStop();
    };

    // Mouse fallbacks for desktop testing
    const handleMouseDown = (e: MouseEvent) => {
      setOrigin({ x: e.clientX, y: e.clientY });
      setPosition({ x: 0, y: 0 });
      setActive(true);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!active || !origin) return;
      const dx = e.clientX - origin.x;
      const dy = e.clientY - origin.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);
      const clampedDistance = Math.min(distance, RADIUS);
      const x = Math.cos(angle) * clampedDistance;
      const y = Math.sin(angle) * clampedDistance;

      setPosition({ x, y });
      onMove({ x: x / RADIUS, y: y / RADIUS });
    };

    const handleMouseUp = () => {
        if(active) {
            setActive(false);
            setOrigin(null);
            setPosition({ x: 0, y: 0 });
            onStop();
        }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [active, origin, onMove, onStop]);

  if (!active || !origin) return null;

  return (
    <div 
      className="fixed z-50 pointer-events-none"
      style={{ 
        left: origin.x, 
        top: origin.y,
        transform: 'translate(-50%, -50%)' 
      }}
    >
      {/* Base */}
      <div className="w-32 h-32 rounded-full bg-slate-800/50 border-2 border-white/20 backdrop-blur-sm flex items-center justify-center">
        {/* Stick */}
        <div 
          className="w-12 h-12 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"
          style={{
            transform: `translate(${position.x}px, ${position.y}px)`
          }}
        />
      </div>
    </div>
  );
};

export default Joystick;