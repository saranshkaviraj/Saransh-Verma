import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEntity, Particle, PlayerState, CarType } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, ROAD_X_START, LANE_WIDTH, CARS, ROAD_WIDTH } from '../constants';
import { ChevronLeft, ChevronRight, Zap, Target } from 'lucide-react';

interface GameCanvasProps {
  playerState: PlayerState;
  onGameOver: (score: number, coins: number) => void;
  onPause: () => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ playerState, onGameOver, onPause }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [nitro, setNitro] = useState(100);
  const [isNitroActive, setIsNitroActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Game Loop Refs
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  const playerRef = useRef<GameEntity>({
    x: CANVAS_WIDTH / 2 - 20,
    y: CANVAS_HEIGHT - 150,
    width: 40,
    height: 70,
    speed: 0,
    color: playerState.selectedColor,
  });
  
  const enemiesRef = useRef<GameEntity[]>([]);
  const coinsRef = useRef<GameEntity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const roadOffsetRef = useRef(0);
  const gameSpeedRef = useRef(5);
  const distanceRef = useRef(0);
  const controlRef = useRef({ left: false, right: false, brake: false });

  // Input Handlers
  const handleTouchStart = (action: 'left' | 'right' | 'brake') => {
    if (action === 'left') controlRef.current.left = true;
    if (action === 'right') controlRef.current.right = true;
    if (action === 'brake') controlRef.current.brake = true;
  };

  const handleTouchEnd = (action: 'left' | 'right' | 'brake') => {
    if (action === 'left') controlRef.current.left = false;
    if (action === 'right') controlRef.current.right = false;
    if (action === 'brake') controlRef.current.brake = false;
  };

  const toggleNitro = () => {
    if (nitro > 10) {
      setIsNitroActive(prev => !prev);
    }
  };

  const spawnEnemy = () => {
    const lanes = [0, 1, 2, 3];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    const x = ROAD_X_START + lane * LANE_WIDTH + (LANE_WIDTH - 40) / 2;
    
    // Ensure no overlap with existing top enemies
    const tooClose = enemiesRef.current.some(e => e.y < 150 && Math.abs(e.x - x) < 10);
    if (tooClose) return;

    enemiesRef.current.push({
      x,
      y: -100,
      width: 40,
      height: 70,
      speed: Math.random() * 2 + 2, // Varied speed
      color: ['#475569', '#334155', '#1e293b'][Math.floor(Math.random() * 3)],
      type: 'enemy'
    });
  };

  const spawnCoin = () => {
    const lanes = [0, 1, 2, 3];
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    const x = ROAD_X_START + lane * LANE_WIDTH + (LANE_WIDTH - 20) / 2;
    
    // Ensure no overlap with enemies
    const overlap = enemiesRef.current.some(e => Math.abs(e.y - (-100)) < 100 && Math.abs(e.x - x) < 50);
    if (!overlap) {
      coinsRef.current.push({
        x,
        y: -100,
        width: 20,
        height: 20,
        speed: 0,
        color: '#fbbf24',
        type: 'coin'
      });
    }
  };

  const createExplosion = (x: number, y: number, color: string) => {
    for (let i = 0; i < 20; i++) {
      particlesRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        life: 1.0,
        color: color,
        size: Math.random() * 4 + 2
      });
    }
  };

  const createExhaust = (x: number, y: number, isNitro: boolean) => {
     if (Math.random() > 0.5) return;
     particlesRef.current.push({
        x: x + 10 + Math.random() * 20,
        y: y + 70,
        vx: (Math.random() - 0.5) * 1,
        vy: Math.random() * 2 + 2,
        life: 0.5,
        color: isNitro ? '#06b6d4' : '#94a3b8',
        size: isNitro ? 4 : 2
     });
  };

  const drawCar = (ctx: CanvasRenderingContext2D, entity: GameEntity, isPlayer: boolean) => {
    ctx.save();
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(entity.x + 5, entity.y + 5, entity.width, entity.height);

    // Body
    ctx.fillStyle = entity.color;
    // Simple rounded rect
    ctx.beginPath();
    ctx.roundRect(entity.x, entity.y, entity.width, entity.height, 5);
    ctx.fill();

    // Roof / Windshield
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(entity.x + 5, entity.y + 15, entity.width - 10, 15); // Front glass
    ctx.fillRect(entity.x + 5, entity.y + 45, entity.width - 10, 10); // Rear glass
    
    // Roof top
    ctx.fillStyle = entity.color;
    // Darken roof slightly
    ctx.filter = 'brightness(0.9)';
    ctx.fillRect(entity.x + 5, entity.y + 25, entity.width - 10, 25);
    ctx.filter = 'none';

    // Lights
    if (isPlayer) {
       ctx.fillStyle = '#ef4444'; // Brake lights
       ctx.fillRect(entity.x + 2, entity.y + entity.height - 2, 8, 2);
       ctx.fillRect(entity.x + entity.width - 10, entity.y + entity.height - 2, 8, 2);
       
       // Headlights (Light beam)
       ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
       ctx.beginPath();
       ctx.moveTo(entity.x + 2, entity.y);
       ctx.lineTo(entity.x - 10, entity.y - 100);
       ctx.lineTo(entity.x + 10, entity.y - 100);
       ctx.lineTo(entity.x + 8, entity.y);
       ctx.fill();
       
       ctx.beginPath();
       ctx.moveTo(entity.x + entity.width - 2, entity.y);
       ctx.lineTo(entity.x + entity.width + 10, entity.y - 100);
       ctx.lineTo(entity.x + entity.width - 10, entity.y - 100);
       ctx.lineTo(entity.x + entity.width - 8, entity.y);
       ctx.fill();
    } else {
       // Enemy Headlights
       ctx.fillStyle = '#fbbf24';
       ctx.fillRect(entity.x + 2, entity.y, 8, 2);
       ctx.fillRect(entity.x + entity.width - 10, entity.y, 8, 2);
    }

    ctx.restore();
  };

  const update = (time: number) => {
    const deltaTime = time - lastTimeRef.current;
    lastTimeRef.current = time;

    // Skip large delta (pause or lag)
    if (deltaTime > 100) {
      requestRef.current = requestAnimationFrame(update);
      return;
    }

    // Logic
    const selectedCar = CARS[playerState.selectedCar];
    
    // Speed Control
    let targetSpeed = 8 * selectedCar.speed;
    if (isNitroActive && nitro > 0) {
      targetSpeed *= 1.5;
      setNitro(prev => Math.max(0, prev - 0.5));
      if (nitro <= 0) setIsNitroActive(false);
    } else {
       if (nitro < 100) setNitro(prev => Math.min(100, prev + 0.05)); // Recharge slow
    }
    
    if (controlRef.current.brake) targetSpeed *= 0.5;

    // Accelerate/Decelerate smoothly
    gameSpeedRef.current += (targetSpeed - gameSpeedRef.current) * 0.05;
    
    // Update Score
    distanceRef.current += gameSpeedRef.current * 0.01;
    setScore(Math.floor(distanceRef.current * 10));
    setSpeed(Math.floor(gameSpeedRef.current * 15));

    // Player Movement
    const player = playerRef.current;
    const moveSpeed = 4 * selectedCar.handling;
    
    if (controlRef.current.left) player.x -= moveSpeed;
    if (controlRef.current.right) player.x += moveSpeed;

    // Boundaries
    if (player.x < ROAD_X_START) player.x = ROAD_X_START;
    if (player.x > ROAD_X_START + ROAD_WIDTH - player.width) player.x = ROAD_X_START + ROAD_WIDTH - player.width;

    // Update Road Offset
    roadOffsetRef.current = (roadOffsetRef.current + gameSpeedRef.current) % 40;

    // Spawning
    if (Math.random() < 0.02) spawnEnemy();
    if (Math.random() < 0.01) spawnCoin();

    // Update Enemies
    enemiesRef.current.forEach(enemy => {
      enemy.y += (gameSpeedRef.current - enemy.speed); // Relative speed
      
      // Collision
      if (
        player.x < enemy.x + enemy.width &&
        player.x + player.width > enemy.x &&
        player.y < enemy.y + enemy.height &&
        player.y + player.height > enemy.y
      ) {
         createExplosion(player.x + 20, player.y + 35, '#ef4444');
         onGameOver(Math.floor(distanceRef.current * 10), coinsCollected);
      }
    });

    // Cleanup Enemies
    enemiesRef.current = enemiesRef.current.filter(e => e.y < CANVAS_HEIGHT + 100);

    // Update Coins
    coinsRef.current.forEach((coin, index) => {
      coin.y += gameSpeedRef.current;
      
      // Collision
      if (
        player.x < coin.x + coin.width &&
        player.x + player.width > coin.x &&
        player.y < coin.y + coin.height &&
        player.y + player.height > coin.y
      ) {
         setCoinsCollected(prev => prev + 1);
         // Mark for removal
         coin.y = CANVAS_HEIGHT + 200; 
      }
    });
    coinsRef.current = coinsRef.current.filter(e => e.y < CANVAS_HEIGHT + 100);

    // Update Particles
    createExhaust(player.x, player.y, isNitroActive);
    particlesRef.current.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.05;
    });
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);

    // Draw
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw Grass
        ctx.fillStyle = '#105015';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        // Draw Road
        ctx.fillStyle = '#333';
        ctx.fillRect(ROAD_X_START, 0, ROAD_WIDTH, CANVAS_HEIGHT);
        
        // Road Borders
        ctx.fillStyle = '#fff';
        ctx.fillRect(ROAD_X_START - 5, 0, 5, CANVAS_HEIGHT);
        ctx.fillRect(ROAD_X_START + ROAD_WIDTH, 0, 5, CANVAS_HEIGHT);

        // Lane Markers
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        for (let i = 1; i < 4; i++) {
            const laneX = ROAD_X_START + i * LANE_WIDTH;
            for (let y = -40 + roadOffsetRef.current; y < CANVAS_HEIGHT; y += 80) {
                ctx.fillRect(laneX - 2, y, 4, 30);
            }
        }

        // Draw Coins
        ctx.fillStyle = '#fbbf24';
        coinsRef.current.forEach(coin => {
             ctx.beginPath();
             ctx.arc(coin.x + 10, coin.y + 10, 8, 0, Math.PI * 2);
             ctx.fill();
             ctx.strokeStyle = '#d97706';
             ctx.lineWidth = 2;
             ctx.stroke();
             ctx.fillStyle = '#fff';
             ctx.font = '10px Arial';
             ctx.fillText('$', coin.x + 7, coin.y + 14);
        });

        // Draw Enemies
        enemiesRef.current.forEach(enemy => drawCar(ctx, enemy, false));

        // Draw Player
        drawCar(ctx, player, true);

        // Draw Particles
        particlesRef.current.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
        });
      }
    }

    if (!isPaused) {
       requestRef.current = requestAnimationFrame(update);
    }
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused, isNitroActive]); // Re-bind if pause state changes

  // Control Listeners (Keyboard for desktop debug)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
       if (e.key === 'ArrowLeft') controlRef.current.left = true;
       if (e.key === 'ArrowRight') controlRef.current.right = true;
       if (e.key === 'ArrowDown') controlRef.current.brake = true;
       if (e.key === ' ') toggleNitro();
    };
    const handleKeyUp = (e: KeyboardEvent) => {
       if (e.key === 'ArrowLeft') controlRef.current.left = false;
       if (e.key === 'ArrowRight') controlRef.current.right = false;
       if (e.key === 'ArrowDown') controlRef.current.brake = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nitro]);

  return (
    <div className="relative w-full h-full bg-slate-900 overflow-hidden flex flex-col items-center justify-center">
      {/* Game HUD */}
      <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start z-10 pointer-events-none">
         <div className="flex flex-col gap-1">
             <div className="bg-black/50 backdrop-blur px-4 py-2 rounded-lg border border-white/10 flex items-center gap-2">
                 <span className="text-yellow-400 font-bold text-xl">{coinsCollected}</span>
                 <span className="text-xs text-yellow-200">COINS</span>
             </div>
             <div className="bg-black/50 backdrop-blur px-4 py-2 rounded-lg border border-white/10">
                 <span className="text-white font-racing text-2xl tracking-widest">{score.toString().padStart(6, '0')}</span>
             </div>
         </div>
         
         <div className="flex flex-col items-end gap-2">
             <button onClick={() => { setIsPaused(true); onPause(); }} className="pointer-events-auto bg-white/10 p-2 rounded-lg backdrop-blur hover:bg-white/20 active:scale-95 transition">
                 <div className="w-6 h-6 flex gap-1 justify-center items-center">
                    <div className="w-2 h-4 bg-white rounded-sm"></div>
                    <div className="w-2 h-4 bg-white rounded-sm"></div>
                 </div>
             </button>
             <div className="bg-black/80 rounded-full w-20 h-20 border-2 border-cyan-500 flex items-center justify-center flex-col shadow-[0_0_15px_rgba(6,182,212,0.5)]">
                 <span className="font-racing text-2xl text-cyan-400">{speed}</span>
                 <span className="text-[10px] text-cyan-200">KM/H</span>
             </div>
         </div>
      </div>

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full object-cover max-w-md mx-auto shadow-2xl"
      />

      {/* Touch Controls */}
      <div className="absolute bottom-4 left-0 w-full px-4 pb-4 z-20 flex justify-between items-end max-w-lg mx-auto left-0 right-0">
          
          {/* Steering */}
          <div className="flex gap-4">
              <button
                className="w-20 h-20 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center active:bg-white/30 active:scale-95 transition touch-none"
                onTouchStart={() => handleTouchStart('left')}
                onTouchEnd={() => handleTouchEnd('left')}
                onMouseDown={() => handleTouchStart('left')}
                onMouseUp={() => handleTouchEnd('left')}
                onMouseLeave={() => handleTouchEnd('left')}
              >
                  <ChevronLeft className="w-10 h-10 text-white" />
              </button>
              <button
                className="w-20 h-20 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center active:bg-white/30 active:scale-95 transition touch-none"
                onTouchStart={() => handleTouchStart('right')}
                onTouchEnd={() => handleTouchEnd('right')}
                onMouseDown={() => handleTouchStart('right')}
                onMouseUp={() => handleTouchEnd('right')}
                onMouseLeave={() => handleTouchEnd('right')}
              >
                  <ChevronRight className="w-10 h-10 text-white" />
              </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 items-end">
             <button
                className="w-16 h-16 bg-red-500/20 backdrop-blur-md border border-red-500/50 rounded-full flex items-center justify-center active:bg-red-500/40 active:scale-95 transition touch-none"
                onTouchStart={() => handleTouchStart('brake')}
                onTouchEnd={() => handleTouchEnd('brake')}
                onMouseDown={() => handleTouchStart('brake')}
                onMouseUp={() => handleTouchEnd('brake')}
              >
                  <div className="w-6 h-6 bg-red-500 rounded-sm"></div>
              </button>

              <div className="relative">
                 {/* Nitro Bar */}
                 <div className="absolute -top-4 left-0 w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                     <div className="h-full bg-cyan-400 transition-all duration-200" style={{ width: `${nitro}%` }}></div>
                 </div>
                 <button
                    className={`w-24 h-24 rounded-full flex items-center justify-center border-4 shadow-lg transition active:scale-95 touch-none ${
                        isNitroActive ? 'bg-cyan-500 border-white shadow-[0_0_20px_#06b6d4]' : 'bg-cyan-500/20 border-cyan-500/50 backdrop-blur-md'
                    }`}
                    onClick={toggleNitro}
                 >
                     <Zap className={`w-12 h-12 ${isNitroActive ? 'text-white fill-white' : 'text-cyan-400'}`} />
                 </button>
              </div>
          </div>
      </div>
    </div>
  );
};

export default GameCanvas;