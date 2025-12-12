import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Jelly } from './components/Jelly';
import { Obstacle } from './components/Obstacle';
import { 
  GameState, 
  ObstacleEntity, 
  ObstacleType, 
  PlayerState 
} from './types';
import { 
  GAME_SPEED_START, 
  GAME_SPEED_MAX, 
  GROUND_HEIGHT, 
  OBSTACLE_INTERVAL_MIN, 
  OBSTACLE_INTERVAL_MAX,
  PLAYER_BASE_SIZE,
  PLAYER_SQUISH_WIDTH,
  PLAYER_SQUISH_HEIGHT,
  PLAYER_STRETCH_WIDTH,
  PLAYER_STRETCH_HEIGHT,
  SPRING_TENSION,
  SPRING_FRICTION,
  GAP_HEIGHT_CLEARANCE,
  GAP_WIDTH_CLEARANCE,
  OBSTACLE_WIDTH
} from './constants';

const App = () => {
  // UI State
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  // Game Refs (Mutable state for loop)
  const containerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>();
  const speedRef = useRef(GAME_SPEED_START);
  const distanceRef = useRef(0);
  const nextObstacleAtRef = useRef(500);

  // Player State
  const playerState = useRef<PlayerState>({
    currentWidth: PLAYER_STRETCH_WIDTH, // Default idle state is Stretch (Tall)
    currentHeight: PLAYER_STRETCH_HEIGHT,
    targetWidth: PLAYER_STRETCH_WIDTH,
    targetHeight: PLAYER_STRETCH_HEIGHT,
    velocityW: 0,
    velocityH: 0,
  });

  const [renderPlayer, setRenderPlayer] = useState({ 
    w: PLAYER_STRETCH_WIDTH, 
    h: PLAYER_STRETCH_HEIGHT 
  }); // For React rendering

  // Obstacles
  const [obstacles, setObstacles] = useState<ObstacleEntity[]>([]);
  const obstaclesRef = useRef<ObstacleEntity[]>([]);

  // Input State
  const isPressingRef = useRef(false);

  // --- Audio ---
  const squishAudio = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2573/2573-preview.mp3')); // Squish sound
  const stretchAudio = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3')); // Pop sound
  const crashAudio = useRef(new Audio('https://assets.mixkit.co/active_storage/sfx/2143/2143-preview.mp3')); // Hit sound
  
  useEffect(() => {
    // Preload and config audio
    squishAudio.current.volume = 0.3;
    stretchAudio.current.volume = 0.3;
    crashAudio.current.volume = 0.5;
  }, []);

  const playSound = (type: 'squish' | 'stretch' | 'crash') => {
    if (isMuted) return;
    const audio = type === 'squish' ? squishAudio.current : type === 'stretch' ? stretchAudio.current : crashAudio.current;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  };

  // --- Game Loop ---
  const spawnObstacle = (canvasWidth: number) => {
    const type = Math.random() > 0.5 ? ObstacleType.LOW_GAP : ObstacleType.NARROW_PIPE;
    const newObstacle: ObstacleEntity = {
      id: Date.now() + Math.random(),
      x: canvasWidth + 100,
      type,
      passed: false,
      width: OBSTACLE_WIDTH,
      gapHeight: type === ObstacleType.LOW_GAP ? GAP_HEIGHT_CLEARANCE : undefined,
      gapWidth: type === ObstacleType.NARROW_PIPE ? GAP_WIDTH_CLEARANCE : undefined,
    };
    
    obstaclesRef.current.push(newObstacle);
    setObstacles([...obstaclesRef.current]);
  };

  const updatePhysics = () => {
    const p = playerState.current;

    // 1. Spring Physics for Width
    const forceW = (p.targetWidth - p.currentWidth) * SPRING_TENSION;
    p.velocityW = p.velocityW * SPRING_FRICTION + forceW;
    p.currentWidth += p.velocityW;

    // 2. Spring Physics for Height
    const forceH = (p.targetHeight - p.currentHeight) * SPRING_TENSION;
    p.velocityH = p.velocityH * SPRING_FRICTION + forceH;
    p.currentHeight += p.velocityH;

    // 3. Sync visual state (throttled slightly by React's nature, but fine for this simple shape)
    // Actually, setting state every frame for just w/h might be heavy. 
    // Optimization: Update DOM directly if possible? 
    // For this demo, let's try setState, if laggy, we switch to ref.
    setRenderPlayer({ w: p.currentWidth, h: p.currentHeight });
  };

  const checkCollisions = () => {
    const p = playerState.current;
    // Player Position: Fixed X (approx 20% of screen). 
    // Let's assume container is 100% width. We need absolute pixels or relative.
    // Let's assume standard 1920x1080 logic scaled down, or dynamic.
    // We'll define Player X as constant 150px from left.
    const playerX = 150; 
    const playerRight = playerX + p.currentWidth;
    
    // Iterate backwards to allow removal if needed (though we just mark passed)
    for (const obs of obstaclesRef.current) {
      const obsLeft = obs.x;
      const obsRight = obs.x + obs.width;

      // Check overlapping X range
      const overlappingX = playerRight > obsLeft && playerX < obsRight;

      if (overlappingX) {
        if (obs.type === ObstacleType.LOW_GAP) {
           // Collision if Player Height > Gap Height
           // Gap is at bottom. Max allowed height is obs.gapHeight
           // Actually, in Obstacle.tsx, gapHeight is the space at the bottom.
           // So if player.height > obs.gapHeight, we crash.
           if (p.currentHeight > (obs.gapHeight || 0)) {
             return true; // Crash
           }
        } else if (obs.type === ObstacleType.NARROW_PIPE) {
           // Collision if Player Width > Gap Width
           if (p.currentWidth > (obs.gapWidth || 0)) {
             return true; // Crash
           }
        }
      }
    }
    return false;
  };

  const loop = useCallback((time: number) => {
    if (gameState !== GameState.PLAYING) return;
    
    if (!lastTimeRef.current) lastTimeRef.current = time;
    const deltaTime = time - lastTimeRef.current; // ms
    lastTimeRef.current = time;

    // Calculate Speed (pixels per frame approx, adjusted for delta)
    // Target 60fps. 16ms per frame.
    const timeScale = deltaTime / 16.67;
    const currentSpeed = speedRef.current * timeScale;

    // Increase speed slowly
    if (speedRef.current < GAME_SPEED_MAX) {
      speedRef.current += 0.001 * timeScale;
    }

    // Update Distance & Score
    distanceRef.current += currentSpeed;
    const newScore = Math.floor(distanceRef.current / 100);
    if (newScore > score) setScore(newScore);

    // Spawn Obstacles
    const containerWidth = containerRef.current?.clientWidth || window.innerWidth;
    if (distanceRef.current > nextObstacleAtRef.current) {
      spawnObstacle(containerWidth);
      // Next obstacle distance varies
      nextObstacleAtRef.current = distanceRef.current + OBSTACLE_INTERVAL_MIN + Math.random() * (OBSTACLE_INTERVAL_MAX - OBSTACLE_INTERVAL_MIN);
    }

    // Move Obstacles
    obstaclesRef.current.forEach(obs => {
      obs.x -= currentSpeed;
    });

    // Cleanup off-screen obstacles
    if (obstaclesRef.current.length > 0 && obstaclesRef.current[0].x < -200) {
      obstaclesRef.current.shift();
    }
    
    // Only trigger React update for obstacles if changed significantly or simple dirty check?
    // Actually, updating obstacles state every frame IS heavy for React.
    // Better: Update mutable ref, and only setObstacles for rendering.
    // We are setting it anyway. Let's see if React 18 handles it well. 
    // It should be fine for < 10 items.
    setObstacles([...obstaclesRef.current]);

    // Physics
    updatePhysics();

    // Collision
    if (checkCollisions()) {
      playSound('crash');
      handleGameOver();
      return; // Stop loop
    }

    requestRef.current = requestAnimationFrame(loop);
  }, [gameState, score]);

  const handleGameOver = () => {
    setGameState(GameState.GAME_OVER);
    if (score > highScore) setHighScore(score);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
  };

  const startGame = () => {
    setGameState(GameState.PLAYING);
    setScore(0);
    speedRef.current = GAME_SPEED_START;
    distanceRef.current = 0;
    nextObstacleAtRef.current = 500;
    obstaclesRef.current = [];
    setObstacles([]);
    
    // Reset Player
    playerState.current = {
      currentWidth: PLAYER_STRETCH_WIDTH,
      currentHeight: PLAYER_STRETCH_HEIGHT,
      targetWidth: PLAYER_STRETCH_WIDTH,
      targetHeight: PLAYER_STRETCH_HEIGHT,
      velocityW: 0,
      velocityH: 0
    };
    isPressingRef.current = false;
    
    lastTimeRef.current = undefined;
    requestRef.current = requestAnimationFrame(loop);
  };

  // --- Input Handlers ---
  const handleInputStart = () => {
    if (gameState !== GameState.PLAYING) return;
    isPressingRef.current = true;
    // Target: SQUISH (Wide/Short)
    playerState.current.targetWidth = PLAYER_SQUISH_WIDTH;
    playerState.current.targetHeight = PLAYER_SQUISH_HEIGHT;
    playSound('squish');
  };

  const handleInputEnd = () => {
    if (gameState !== GameState.PLAYING) return;
    isPressingRef.current = false;
    // Target: STRETCH (Thin/Tall) - Default
    playerState.current.targetWidth = PLAYER_STRETCH_WIDTH;
    playerState.current.targetHeight = PLAYER_STRETCH_HEIGHT;
    playSound('stretch');
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowDown') {
        if (!isPressingRef.current) handleInputStart();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowDown') {
        handleInputEnd();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  // Loop trigger
  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      requestRef.current = requestAnimationFrame(loop);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, loop]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-slate-900 overflow-hidden select-none"
      onMouseDown={handleInputStart}
      onMouseUp={handleInputEnd}
      onMouseLeave={handleInputEnd}
      onTouchStart={handleInputStart}
      onTouchEnd={handleInputEnd}
    >
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-900 to-purple-900">
        {/* Moving Grid/Stripes */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '100px 100px',
            transform: `perspective(500px) rotateX(60deg) translateY(${ (Date.now() / 10) % 100 }px) scale(2)`, // Pseudo-motion in background?
            // Note: In a real loop, we'd update bg position via ref for smoothness. 
            // For now, static grid is okay, or simple CSS animation.
          }}
        />
        {/* Simple moving clouds/particles */}
         <div className="absolute inset-0 opacity-20"
            style={{
                background: 'radial-gradient(circle, white 2px, transparent 2px)',
                backgroundSize: '60px 60px',
                transform: `translateX(-${score * 5}px)` // Parallax effect using score
            }}
         />
      </div>

      {/* Game World Container */}
      <div className="absolute inset-0 w-full h-full max-w-6xl mx-auto border-x border-white/5 relative">
        
        {/* Floor */}
        <div 
            className="absolute bottom-0 w-full bg-indigo-950 border-t-4 border-indigo-500"
            style={{ height: `${GROUND_HEIGHT}px` }}
        >
            <div className="w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
        </div>

        {/* Obstacles */}
        {obstacles.map(obs => (
            <Obstacle 
                key={obs.id} 
                obstacle={obs} 
                gameHeight={containerRef.current?.clientHeight || window.innerHeight} 
            />
        ))}

        {/* Player */}
        <div 
            className="absolute bottom-0 z-20"
            style={{
                left: '150px', // Fixed X
                bottom: `${GROUND_HEIGHT}px`, // Fixed Y (on top of ground)
                // We don't animate Left/Bottom, just Width/Height
            }}
        >
             {/* Center the Jelly horizontally in its container if width changes? 
                 Actually, we want left-aligned or center-aligned?
                 Usually runner characters are centered on their "Track".
                 If width changes, we should probably grow from center.
                 So translateX(-50%).
             */}
             <div style={{ transform: 'translateX(0)' }}> 
                <Jelly 
                    width={renderPlayer.w} 
                    height={renderPlayer.h} 
                    isDead={gameState === GameState.GAME_OVER}
                />
             </div>
        </div>

        {/* UI Overlay: Score */}
        <div className="absolute top-10 right-10 flex flex-col items-end z-30">
             <div className="text-4xl font-black text-white italic tracking-wider drop-shadow-lg">
                {score.toString().padStart(5, '0')}
             </div>
             <div className="text-sm text-indigo-300 font-bold uppercase tracking-widest">Score</div>
        </div>

        {/* Mute Button */}
        <button 
            onClick={(e) => { e.stopPropagation(); setIsMuted(!isMuted); }}
            className="absolute top-10 left-10 p-3 bg-white/10 rounded-full hover:bg-white/20 transition backdrop-blur-sm z-50"
        >
            {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
        </button>

        {/* Start / Game Over Screen */}
        {gameState !== GameState.PLAYING && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center z-40 text-center animate-in fade-in duration-300">
                <div className="mb-8">
                    <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-violet-500 mb-2 drop-shadow-2xl">
                        JELLY<br/>SQUEEZE
                    </h1>
                    <p className="text-indigo-200 text-lg md:text-xl font-medium tracking-wide">
                        Shape-shift to survive!
                    </p>
                </div>

                {gameState === GameState.GAME_OVER && (
                    <div className="mb-8 p-6 bg-indigo-900/50 rounded-2xl border border-indigo-500/30">
                        <div className="text-2xl font-bold text-pink-400 mb-1">CRASHED!</div>
                        <div className="text-white">Score: {score}</div>
                        <div className="text-indigo-300 text-sm">Best: {highScore}</div>
                    </div>
                )}

                <button 
                    onClick={(e) => { e.stopPropagation(); startGame(); }}
                    className="group relative px-8 py-4 bg-pink-500 hover:bg-pink-400 text-white rounded-full font-bold text-xl transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_rgba(236,72,153,0.5)] flex items-center gap-3"
                >
                    {gameState === GameState.GAME_OVER ? <RotateCcw size={24} /> : <Play size={24} />}
                    {gameState === GameState.GAME_OVER ? "TRY AGAIN" : "START GAME"}
                    
                    {/* Button glow effect */}
                    <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                </button>

                {/* Tutorial */}
                <div className="mt-12 flex items-center gap-8 text-indigo-300 opacity-80">
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-16 h-12 bg-indigo-800 border-2 border-indigo-500 rounded-lg flex items-center justify-center animate-pulse">
                            <span className="text-xs font-bold">HOLD</span>
                        </div>
                        <span className="text-sm font-bold">SQUISH</span>
                        <div className="w-12 h-4 bg-pink-500 rounded-full"></div>
                    </div>
                    <div className="w-px h-16 bg-indigo-700"></div>
                    <div className="flex flex-col items-center gap-2">
                        <div className="w-16 h-12 bg-indigo-800 border-2 border-indigo-500 rounded-lg flex items-center justify-center">
                            <span className="text-xs font-bold">RELEASE</span>
                        </div>
                        <span className="text-sm font-bold">STRETCH</span>
                        <div className="w-4 h-12 bg-pink-500 rounded-full"></div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default App;
