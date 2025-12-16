import React, { useState } from 'react';
import { ArrowLeft, Lock, Check, Zap, Target } from 'lucide-react';
import { PlayerState, CarType } from '../../types';
import { CARS, COLORS } from '../../constants';

interface GarageProps {
  playerState: PlayerState;
  onBuyCar: (carId: CarType) => void;
  onSelectCar: (carId: CarType) => void;
  onSelectColor: (color: string) => void;
  onBack: () => void;
}

const Garage: React.FC<GarageProps> = ({ playerState, onBuyCar, onSelectCar, onSelectColor, onBack }) => {
  const [viewingCar, setViewingCar] = useState<CarType>(playerState.selectedCar);

  const carConfig = CARS[viewingCar];
  const isOwned = playerState.ownedCars.includes(viewingCar);
  const isSelected = playerState.selectedCar === viewingCar;
  const canAfford = playerState.coins >= carConfig.price;

  return (
    <div className="absolute inset-0 z-50 bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="p-4 flex items-center justify-between bg-slate-900/50 backdrop-blur z-10">
        <button onClick={onBack} className="p-2 bg-white/10 rounded-full active:scale-95 transition">
           <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="font-racing text-xl">GARAGE</span>
        <div className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full border border-yellow-500/30 font-bold">
           ${playerState.coins}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pb-20">
         
         {/* Car Preview */}
         <div className="h-64 flex items-center justify-center relative bg-gradient-to-b from-slate-800 to-slate-900">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/5 to-transparent"></div>
             
             {/* Simple CSS representation of the car for preview */}
             <div className="relative w-32 h-56 transition-all duration-300 transform">
                 <div className="absolute inset-0 rounded-xl shadow-2xl" style={{ backgroundColor: playerState.selectedCar === viewingCar ? playerState.selectedColor : carConfig.color }}></div>
                 <div className="absolute top-4 left-4 right-4 h-12 bg-black/30 rounded-lg"></div>
                 <div className="absolute bottom-4 left-4 right-4 h-8 bg-black/30 rounded-lg"></div>
                 <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white/20 font-racing text-4xl rotate-90 whitespace-nowrap">
                     {carConfig.name}
                 </div>
             </div>
         </div>

         {/* Car Selector */}
         <div className="flex gap-4 p-4 overflow-x-auto snap-x">
             {Object.values(CARS).map((car) => (
                 <button
                    key={car.id}
                    onClick={() => setViewingCar(car.id)}
                    className={`flex-shrink-0 w-32 p-3 rounded-xl border-2 transition-all snap-center ${
                        viewingCar === car.id ? 'border-cyan-500 bg-cyan-500/10' : 'border-white/10 bg-white/5'
                    }`}
                 >
                     <div className="font-bold text-sm mb-1">{car.name}</div>
                     <div className="text-xs text-gray-400">{car.price === 0 ? 'FREE' : `$${car.price}`}</div>
                 </button>
             ))}
         </div>

         {/* Stats */}
         <div className="px-6 py-4 space-y-4">
             <div>
                 <div className="flex justify-between text-sm mb-1 text-gray-400">
                     <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Speed</span>
                     <span>{(carConfig.speed * 10).toFixed(0)}/20</span>
                 </div>
                 <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                     <div className="h-full bg-cyan-400" style={{ width: `${(carConfig.speed / 2) * 100}%` }}></div>
                 </div>
             </div>
             <div>
                 <div className="flex justify-between text-sm mb-1 text-gray-400">
                     <span className="flex items-center gap-1"><Target className="w-3 h-3" /> Handling</span>
                     <span>{(carConfig.handling * 10).toFixed(0)}/20</span>
                 </div>
                 <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                     <div className="h-full bg-purple-400" style={{ width: `${(carConfig.handling / 2) * 100}%` }}></div>
                 </div>
             </div>
         </div>

         {/* Color Picker (Only if owned) */}
         {isOwned && isSelected && (
             <div className="px-6 py-2">
                 <h3 className="text-sm text-gray-400 mb-3 uppercase">Paint Job</h3>
                 <div className="flex flex-wrap gap-3">
                     {COLORS.map(color => (
                         <button
                            key={color}
                            onClick={() => onSelectColor(color)}
                            className={`w-10 h-10 rounded-full border-2 transition-transform active:scale-90 ${playerState.selectedColor === color ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
                            style={{ backgroundColor: color }}
                         />
                     ))}
                 </div>
             </div>
         )}
      </div>

      {/* Action Footer */}
      <div className="p-4 bg-slate-900 border-t border-white/10 safe-area-bottom">
          {isOwned ? (
              isSelected ? (
                  <button className="w-full py-4 bg-gray-700 text-gray-400 font-bold rounded-xl flex items-center justify-center gap-2 cursor-default">
                      <Check className="w-5 h-5" /> EQUIPPED
                  </button>
              ) : (
                  <button 
                    onClick={() => onSelectCar(viewingCar)}
                    className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl active:scale-95 transition"
                  >
                      SELECT CAR
                  </button>
              )
          ) : (
              <button 
                onClick={() => canAfford ? onBuyCar(viewingCar) : null}
                disabled={!canAfford}
                className={`w-full py-4 font-bold rounded-xl flex items-center justify-center gap-2 active:scale-95 transition ${
                    canAfford ? 'bg-yellow-500 hover:bg-yellow-400 text-black' : 'bg-slate-700 text-gray-500 opacity-50'
                }`}
              >
                  {canAfford ? 'BUY NOW' : 'NOT ENOUGH COINS'}
                  <span className="bg-black/20 px-2 py-0.5 rounded text-sm">${carConfig.price}</span>
              </button>
          )}
      </div>

    </div>
  );
};

export default Garage;
