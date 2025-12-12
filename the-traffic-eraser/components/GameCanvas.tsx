import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Car, CarType, Direction, GameState, Particle } from '../types';
import { CAR_CONFIG, LANE_WIDTH, SPAWN_MARGIN, INTERSECTION_SIZE } from '../constants';
import LiveTrafficCopter from './LiveTrafficCopter';

// Helper to get random item from array
const sample = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const INITIAL_STATE: GameState = {
  isPlaying: false,
  isGameOver: false,
  score: 0,
  highScore: 0,
};

const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  
  // Game Entities Refs (mutable for performance in loop)
  const carsRef = useRef<Car[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lastSpawnTimeRef = useRef<number>(0);
  const spawnIntervalRef = useRef<number>(1500); // Start slower
  
  // Initialize Dimensions
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

  const resetGame = () => {
    carsRef.current = [];
    particlesRef.current = [];
    spawnIntervalRef.current = 1500;
    setGameState(prev => ({ ...INITIAL_STATE, isPlaying: true, highScore: prev.highScore }));
  };

  const spawnCar = (time: number) => {
    // 4 Spawn points: North, South, East, West
    const directions = [Direction.NORTH, Direction.SOUTH, Direction.EAST, Direction.WEST];
    const spawnDir = sample(directions);
    
    // Choose Type based on randomness and progression (simple probability)
    const rand = Math.random();
    let type = CarType.NORMAL;
    if (rand > 0.9) type = CarType.TANKER;
    else if (rand > 0.8) type = CarType.AMBULANCE;
    else if (rand > 0.6) type = CarType.SPORTS;

    const config = CAR_CONFIG[type];
    const cx = dimensions.width / 2;
    const cy = dimensions.height / 2;
    
    let x = 0, y = 0, vx = 0, vy = 0;
    
    // Lane offset to center them in the right lane
    const offset = LANE_WIDTH / 2;

    switch (spawnDir) {
      case Direction.NORTH: // Spawns top, moves down
        x = cx - offset; 
        y = -SPAWN_MARGIN;
        break;
      case Direction.SOUTH: // Spawns bottom, moves up
        x = cx + offset;
        y = dimensions.height + SPAWN_MARGIN;
        break;
      case Direction.EAST: // Spawns right, moves left
        x = dimensions.width + SPAWN_MARGIN;
        y = cy - offset;
        break;
      case Direction.WEST: // Spawns left, moves right
        x = -SPAWN_MARGIN;
        y = cy + offset;
        break;
    }

    const newCar: Car = {
      id: Math.random().toString(36).substr(2, 9),
      x,
      y,
      width: (spawnDir === Direction.NORTH || spawnDir === Direction.SOUTH) ? 30 : 50, // width is orthogonal to direction logic usually, but here simple rect
      height: (spawnDir === Direction.NORTH || spawnDir === Direction.SOUTH) ? 50 : 30,
      speed: config.speed,
      direction: spawnDir,
      type,
      hp: config.hp,
      color: config.color,
      markedForDeletion: false,
      flashFrame: 0
    };
    
    carsRef.current.push(newCar);
  };

  const createExplosion = (x: number, y: number, color: string, count: number = 20) => {
    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: Math.random().toString(),
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color: color,
        size: Math.random() * 5 + 2
      });
    }
  };

  const update = (time: number) => {
    if (!gameState.isPlaying || gameState.isGameOver) return;

    // Spawning
    if (time - lastSpawnTimeRef.current > spawnIntervalRef.current) {
      spawnCar(time);
      lastSpawnTimeRef.current = time;
      // Ramp up difficulty
      spawnIntervalRef.current = Math.max(500, spawnIntervalRef.current * 0.99); 
    }

    // Update Cars
    const cars = carsRef.current;
    const cw = dimensions.width;
    const ch = dimensions.height;

    // Movement & Out of bounds
    for (let i = cars.length - 1; i >= 0; i--) {
      const car = cars[i];
      
      switch (car.direction) {
        case Direction.NORTH: car.y += car.speed; break;
        case Direction.SOUTH: car.y -= car.speed; break;
        case Direction.EAST: car.x -= car.speed; break;
        case Direction.WEST: car.x += car.speed; break;
      }

      // Check success (left screen safely)
      let safelyExited = false;
      if (car.direction === Direction.NORTH && car.y > ch + 100) safelyExited = true;
      if (car.direction === Direction.SOUTH && car.y < -100) safelyExited = true;
      if (car.direction === Direction.EAST && car.x < -100) safelyExited = true;
      if (car.direction === Direction.WEST && car.x > cw + 100) safelyExited = true;

      if (safelyExited) {
        setGameState(prev => ({ ...prev, score: prev.score + 1 }));
        cars.splice(i, 1);
        continue;
      }
      
      if (car.flashFrame > 0) car.flashFrame--;
    }

    // Collision Detection (O(N^2) but N is small, < 20 usually)
    for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
            const c1 = cars[i];
            const c2 = cars[j];
            
            // Simple AABB
            // Adjust hitboxes slightly smaller than graphics to be forgiving
            const buffer = 5;
            if (
                c1.x < c2.x + (c2.direction === Direction.EAST || c2.direction === Direction.WEST ? 50 : 30) - buffer &&
                c1.x + (c1.direction === Direction.EAST || c1.direction === Direction.WEST ? 50 : 30) - buffer > c2.x &&
                c1.y < c2.y + (c2.direction === Direction.EAST || c2.direction === Direction.WEST ? 30 : 50) - buffer &&
                c1.y + (c1.direction === Direction.EAST || c1.direction === Direction.WEST ? 30 : 50) - buffer > c2.y
            ) {
                // CRASH!
                createExplosion(c1.x, c1.y, '#ff0000', 50);
                createExplosion(c2.x, c2.y, '#ff0000', 50);
                setGameState(prev => ({ 
                  ...prev, 
                  isGameOver: true, 
                  highScore: Math.max(prev.score, prev.highScore) 
                }));
            }
        }
    }

    // Update Particles
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.02;
        if (p.life <= 0) particlesRef.current.splice(i, 1);
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, dimensions.width, dimensions.height);

    // Draw Road
    const cx = dimensions.width / 2;
    const cy = dimensions.height / 2;
    const roadWidth = LANE_WIDTH * 2; // 2 lanes total (1 each way)

    ctx.fillStyle = '#333';
    // Vertical Road
    ctx.fillRect(cx - roadWidth / 2, 0, roadWidth, dimensions.height);
    // Horizontal Road
    ctx.fillRect(0, cy - roadWidth / 2, dimensions.width, roadWidth);

    // Lane Markings
    ctx.strokeStyle = '#fbbf24'; // Amber
    ctx.setLineDash([20, 20]);
    ctx.lineWidth = 2;
    
    // Vertical Line
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, dimensions.height);
    ctx.stroke();

    // Horizontal Line
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(dimensions.width, cy);
    ctx.stroke();

    ctx.setLineDash([]);

    // Draw Cars
    carsRef.current.forEach(car => {
        // Body
        ctx.save();
        ctx.translate(car.x, car.y); // Top-left of car
        
        // Dimensions depend on orientation logic in update, but here we just draw rect based on pre-calced w/h?
        // Actually in spawnCar I set w/h based on direction.
        
        // Flash effect
        if (car.flashFrame > 0) {
            ctx.fillStyle = '#ffffff';
        } else {
            ctx.fillStyle = car.color;
        }

        // Use pre-calculated width/height from spawn
        const w = (car.direction === Direction.EAST || car.direction === Direction.WEST) ? 50 : 30;
        const h = (car.direction === Direction.EAST || car.direction === Direction.WEST) ? 30 : 50;
        
        // Shadow
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 10;
        
        ctx.fillRect(0, 0, w, h);
        
        // Details (Cross for ambulance)
        if (car.type === CarType.AMBULANCE) {
             ctx.fillStyle = 'red';
             const crossThick = 6;
             const crossLen = 14;
             ctx.fillRect(w/2 - crossLen/2, h/2 - crossThick/2, crossLen, crossThick);
             ctx.fillRect(w/2 - crossThick/2, h/2 - crossLen/2, crossThick, crossLen);
        }

        ctx.restore();
    });

    // Draw Particles
    particlesRef.current.forEach(p => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    });

    // Danger Zone Highlight (subtle)
    // ctx.fillStyle = 'rgba(255, 0, 0, 0.1)';
    // ctx.fillRect(cx - roadWidth/2, cy - roadWidth/2, roadWidth, roadWidth);
  };

  const loop = (time: number) => {
    update(time);
    draw();
    requestRef.current = requestAnimationFrame(loop);
  };

  useEffect(() => {
    // Handle resize
    const handleResize = () => {
        setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    
    // Start loop
    requestRef.current = requestAnimationFrame(loop);
    
    return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        window.removeEventListener('resize', handleResize);
    };
  }, [gameState, dimensions]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState.isGameOver || !gameState.isPlaying) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Check clicks on cars (reverse iterate to click top cars first)
    for (let i = carsRef.current.length - 1; i >= 0; i--) {
        const car = carsRef.current[i];
        const w = (car.direction === Direction.EAST || car.direction === Direction.WEST) ? 50 : 30;
        const h = (car.direction === Direction.EAST || car.direction === Direction.WEST) ? 30 : 50;
        
        // Hitbox expansion for touch
        const pad = 20;

        if (
            clickX >= car.x - pad &&
            clickX <= car.x + w + pad &&
            clickY >= car.y - pad &&
            clickY <= car.y + h + pad
        ) {
            // Hit!
            
            // Logic
            if (car.type === CarType.AMBULANCE) {
                setGameState(prev => ({ ...prev, isGameOver: true }));
                createExplosion(car.x, car.y, 'white', 50);
                return; // Instant fail
            }

            car.hp -= 1;
            car.flashFrame = 5;

            if (car.hp <= 0) {
                // Delete
                createExplosion(car.x + w/2, car.y + h/2, car.color, 15);
                carsRef.current.splice(i, 1);
            }
            
            break; // Only click one car
        }
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-neutral-900 select-none">
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="block cursor-crosshair"
        onPointerDown={handlePointerDown}
      />
      
      {/* Live AI Overlay */}
      <LiveTrafficCopter canvasRef={canvasRef} isGameRunning={gameState.isPlaying && !gameState.isGameOver} />

      {/* UI Layer */}
      <div className="absolute top-0 left-0 p-4 text-white font-mono z-10 pointer-events-none">
        <h1 className="text-2xl font-bold italic tracking-tighter text-yellow-400 drop-shadow-md">TRAFFIC ERASER</h1>
        <p className="text-xl">SCORE: {gameState.score}</p>
        <p className="text-sm opacity-50">HIGH: {gameState.highScore}</p>
      </div>

      {/* Start Screen */}
      {!gameState.isPlaying && !gameState.isGameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
            <div className="text-center p-8 max-w-md">
                <h1 className="text-5xl font-black text-yellow-500 mb-6 tracking-tight">TRAFFIC ERASER</h1>
                <p className="text-gray-300 mb-8 text-lg">
                    The intersection is doomed. You are the Chaos Manager.<br/>
                    <span className="text-red-400 font-bold">TAP cars to DELETE them.</span><br/>
                    Prevent crashes at all costs.
                </p>
                <div className="grid grid-cols-2 gap-4 text-left text-sm bg-neutral-800 p-4 rounded-lg mb-8">
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-blue-500"></div><span>Normal Car (1 Tap)</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-orange-500"></div><span>Tanker (2 Taps)</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-500"></div><span>Sports Car (Fast)</span></div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-white border border-red-500"></div><span>Ambulance (DON'T TOUCH)</span></div>
                </div>
                <button 
                    onClick={resetGame}
                    className="px-8 py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-xl rounded-full transition-transform hover:scale-105 active:scale-95 shadow-xl"
                >
                    START CHAOS
                </button>
            </div>
        </div>
      )}

      {/* Game Over Screen */}
      {gameState.isGameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-900/90 z-30">
             <div className="text-center p-8 animate-bounce-in">
                <h1 className="text-6xl font-black text-white mb-2">CRASH!</h1>
                <p className="text-2xl text-red-200 mb-8">The intersection has fallen.</p>
                <div className="text-4xl font-mono mb-8 bg-black/30 p-4 rounded inline-block">
                    SCORE: {gameState.score}
                </div>
                <div>
                    <button 
                        onClick={resetGame}
                        className="px-8 py-4 bg-white hover:bg-gray-100 text-red-900 font-black text-xl rounded-full transition-transform hover:scale-105 shadow-xl"
                    >
                        TRY AGAIN
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default GameCanvas;
