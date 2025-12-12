import React from 'react';
import { ObstacleEntity, ObstacleType } from '../types';
import { GROUND_HEIGHT, OBSTACLE_WIDTH } from '../constants';

interface ObstacleProps {
  obstacle: ObstacleEntity;
  gameHeight: number;
}

export const Obstacle: React.FC<ObstacleProps> = ({ obstacle, gameHeight }) => {
  const isPipe = obstacle.type === ObstacleType.NARROW_PIPE;
  const isGap = obstacle.type === ObstacleType.LOW_GAP;
  
  // Tailwind colors for obstacles
  const colorClass = "bg-indigo-400";
  const borderClass = "border-4 border-indigo-600";
  const stripeStyle = {
    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.1) 10px, rgba(0,0,0,0.1) 20px)'
  };

  if (isGap) {
    // Low Gap: Needs Squish.
    // It's a wall hanging from the TOP down to (GameHeight - Ground - GapHeight)
    // Actually, visually it's easier to position from Bottom.
    // The "Gap" is at the bottom. The obstacle is the wall ABOVE the gap.
    const gapH = obstacle.gapHeight || 50;
    const wallHeight = gameHeight - GROUND_HEIGHT - gapH;

    return (
      <div
        className={`absolute bottom-[${GROUND_HEIGHT}px] ${colorClass} ${borderClass} rounded-b-xl shadow-lg`}
        style={{
            left: `${obstacle.x}px`,
            width: `${obstacle.width}px`,
            height: `${wallHeight}px`,
            bottom: `${GROUND_HEIGHT + gapH}px`, // Starts above the gap
            ...stripeStyle
        }}
      >
        {/* Hazard markings */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-4/5 h-2 bg-yellow-400/50 rounded-full animate-pulse" />
      </div>
    );
  }

  if (isPipe) {
    // Narrow Pipe: Needs Stretch.
    // Two walls: Left and Right relative to the obstacle's center?
    // Usually simpler: The obstacle is a single logical entity, but visually two blocks.
    // We will render two blocks with a gap in the center.
    // However, our game logic treats obstacle.x as the LEFT edge.
    // Let's assume obstacle.width is the total width of the danger zone. 
    // Wait, simpler: Two vertical pillars.
    // Let's say obstacle.x is the start of the pillars.
    // The "Hole" is fixed in the horizontal center of the track? No, this is a 2D side scroller? 
    // Ah, wait. "Narrow vertical pipes" in a 2D runner usually means two horizontal barriers with a vertical gap, OR vertical barriers with a horizontal gap?
    // Prompt: "Low horizontal gaps (requires squish), narrow vertical pipes (requires stretch)"
    
    // "Narrow vertical pipe" usually implies you are looking from side, and the pipe is narrow horizontally?
    // Wait, if it's a side runner:
    // "Low horizontal gap": Barrier overhead. You must be short.
    // "Narrow vertical pipe": Barrier on sides? 
    // If it's a 2D side-scroller (Mario style), "Narrow vertical pipe" doesn't make sense unless it's a tunnel you enter?
    // BUT! "Shape Shifting Runner" usually implies:
    // Squish = Short & Wide.
    // Stretch = Tall & Thin.
    
    // If I am Tall & Thin, I can fit through a NARROW gap.
    // If I am Short & Wide, I can fit through a LOW gap.
    
    // So "Low Gap" = Horizontal barrier above ground.
    // "Narrow Gap" = Two Vertical barriers enclosing the path. But in a 2D side view, you can't have "side" barriers unless it's 2.5D or top-down.
    // UNLESS: The "Narrow Pipe" is a literal pipe structure in the world that has a narrow opening.
    // Let's implement it as: A massive block with a narrow vertical slit cut out of it.
    // Visually: Block on Top + Block on Bottom? No, that's vertical gap.
    // Maybe: Two Blocks, Left and Right? No, we are moving Right.
    // Re-read mechanic: "Narrow vertical pipes (requires stretch)".
    // This implies the restriction is on WIDTH.
    // So there must be walls at the player's Z-depth?
    // Or maybe the game is faux-3D?
    // Let's stick to 2D side scroller but visualize the "Narrow Pipe" as two foreground/background layers or just a visual "Tunnel" graphic.
    // ACTUALLY: Let's make it a WALL with a thin vertical slit in the middle.
    // Since we are moving Right, we hit the wall. The wall has a slit.
    // If we are wider than the slit, we crash.
    // If we are thinner (Stretch), we pass.
    
    const gapW = obstacle.gapWidth || 50;
    
    // We render a top block and a bottom block? No, that limits height.
    // We need to limit WIDTH.
    // In a pure 2D side scroller, colliding with "Width" is tricky unless the "Obstacle" is strictly a generic "Passage".
    // Let's visualize it as two big metal clamps coming from top and bottom that don't quite meet, but have "spikes" or "fields" on the sides?
    // No, simplest interpretation:
    // The "Narrow Pipe" is a vertical tunnel. To enter it, you must be thin.
    // Visual: A wall with a slit.
    // Since we are side-view, we can't see the "width" of the slit easily unless we fake perspective.
    // Let's fake perspective!
    // We will render the "Front Face" of a wall with a cut-out in the middle.
    
    return (
      <div
        className="absolute bottom-0 z-10"
        style={{
          left: `${obstacle.x}px`,
          width: `${obstacle.width}px`,
          height: `${gameHeight - GROUND_HEIGHT}px`, // Full height
          bottom: `${GROUND_HEIGHT}px`
        }}
      >
        {/* Left 'Clamp' or Wall Part - purely visual representing the width constraint */}
        {/* We need to show that this is a NARROW opening. 
            We can draw a dark wall with a bright vertical strip in the center.
        */}
        <div className={`w-full h-full ${colorClass} ${borderClass} relative flex items-center justify-center`} style={stripeStyle}>
             {/* The "Hole" */}
             <div 
                className="h-full bg-indigo-900/80 border-x-4 border-yellow-400 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]"
                style={{ width: `${gapW}px` }} 
             >
                {/* Tunnel effect lines */}
                <div className="w-full h-full opacity-30" 
                     style={{backgroundImage: 'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.5) 50%)', backgroundSize: '100% 40px'}} />
             </div>
        </div>
        
        {/* Label for clarity */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded">
            STRETCH!
        </div>
      </div>
    );
  }

  return null;
};
