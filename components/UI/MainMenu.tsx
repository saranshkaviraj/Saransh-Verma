import React from 'react';
import { Play, ShoppingBag, Trophy, Zap } from 'lucide-react';

interface MainMenuProps {
  onStart: () => void;
  onGarage: () => void;
  highScore: number;
  coins: number;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart, onGarage, highScore, coins }) => {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 bg-[url('https://images.unsplash.com/photo-1611566026373-c6c85447dbdc?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
      
      <div className="relative z-10 flex flex-col items-center w-full max-w-md px-6 animate-in fade-in zoom-in duration-500">
        
        {/* Title */}
        <div className="mb-12 text-center">
            <h1 className="text-6xl font-black italic text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 to-blue-600 font-racing drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] transform -skew-x-12">
                TURBO
            </h1>
            <h2 className="text-4xl font-bold text-white tracking-widest font-racing transform -skew-x-12 text-red-500 drop-shadow-[0_2px_4px_rgba(239,68,68,0.8)]">
                DRIFTERS
            </h2>
        </div>

        {/* Stats Card */}
        <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 mb-8 backdrop-blur-md flex justify-between items-center shadow-xl">
           <div className="flex flex-col items-center">
              <Trophy className="text-yellow-400 w-6 h-6 mb-1" />
              <span className="text-xs text-gray-400 uppercase tracking-wider">Best Score</span>
              <span className="text-xl font-bold font-racing">{highScore}</span>
           </div>
           <div className="w-px h-10 bg-white/10"></div>
           <div className="flex flex-col items-center">
              <div className="text-yellow-400 font-bold text-lg mb-1 flex items-center gap-1">
                  <span>$</span>
                  <span>{coins}</span>
              </div>
              <span className="text-xs text-gray-400 uppercase tracking-wider">Balance</span>
           </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-4">
            <button 
                onClick={onStart}
                className="group relative w-full h-20 bg-gradient-to-r from-red-600 to-red-500 rounded-xl flex items-center justify-center overflow-hidden shadow-[0_0_20px_rgba(239,68,68,0.4)] active:scale-95 transition-all"
            >
                <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] bg-[length:250%_250%] animate-[shimmer_2s_infinite]"></div>
                <Play className="w-8 h-8 mr-2 fill-white" />
                <span className="text-3xl font-black font-racing tracking-wider italic">RACE</span>
            </button>

            <button 
                onClick={onGarage}
                className="w-full h-16 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl flex items-center justify-center backdrop-blur-md active:scale-95 transition-all"
            >
                <ShoppingBag className="w-6 h-6 mr-3 text-cyan-400" />
                <span className="text-xl font-bold tracking-wide">GARAGE</span>
            </button>
        </div>

        <div className="mt-8 text-center opacity-50 text-xs">
            v1.0.0 • Mobile Optimized
        </div>
      </div>
    </div>
  );
};

export default MainMenu;
