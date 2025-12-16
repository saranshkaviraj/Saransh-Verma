import React from 'react';
import { RotateCw, Home } from 'lucide-react';

interface GameOverProps {
  score: number;
  coins: number;
  onRestart: () => void;
  onHome: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ score, coins, onRestart, onHome }) => {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="w-full max-w-sm px-6 text-center">
        
        <h2 className="text-5xl font-black text-red-500 font-racing italic mb-2 drop-shadow-lg transform -rotate-2">CRASHED!</h2>
        <p className="text-gray-400 mb-8">Your race has ended.</p>

        <div className="bg-slate-800/80 rounded-2xl p-6 border border-white/10 shadow-2xl mb-8">
            <div className="flex justify-between items-end mb-4 pb-4 border-b border-white/10">
                <span className="text-gray-400 text-sm uppercase">Distance</span>
                <span className="text-3xl font-bold font-racing text-white">{score} <span className="text-sm font-normal text-gray-500">m</span></span>
            </div>
            <div className="flex justify-between items-end">
                <span className="text-gray-400 text-sm uppercase">Coins Earned</span>
                <span className="text-2xl font-bold text-yellow-400">+ ${coins}</span>
            </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
            <button 
                onClick={onRestart}
                className="bg-red-500 hover:bg-red-400 text-white rounded-xl py-4 flex flex-col items-center justify-center gap-2 active:scale-95 transition shadow-lg shadow-red-500/20"
            >
                <RotateCw className="w-6 h-6" />
                <span className="font-bold">RETRY</span>
            </button>
            <button 
                onClick={onHome}
                className="bg-slate-700 hover:bg-slate-600 text-white rounded-xl py-4 flex flex-col items-center justify-center gap-2 active:scale-95 transition"
            >
                <Home className="w-6 h-6" />
                <span className="font-bold">MENU</span>
            </button>
        </div>

      </div>
    </div>
  );
};

export default GameOver;
