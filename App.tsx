import React, { useState, useEffect } from 'react';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/UI/MainMenu';
import GameOver from './components/UI/GameOver';
import Garage from './components/UI/Garage';
import { GameScreen, PlayerState, CarType } from './types';
import { CARS } from './constants';

// Initial State
const INITIAL_PLAYER_STATE: PlayerState = {
  coins: 0,
  highScore: 0,
  ownedCars: [CarType.RACER],
  selectedCar: CarType.RACER,
  selectedColor: CARS[CarType.RACER].color,
};

const App: React.FC = () => {
  // Load state from localStorage
  const [playerState, setPlayerState] = useState<PlayerState>(() => {
    const saved = localStorage.getItem('turbo_drifters_save');
    return saved ? JSON.parse(saved) : INITIAL_PLAYER_STATE;
  });

  const [currentScreen, setCurrentScreen] = useState<GameScreen>(GameScreen.MENU);
  const [lastRunScore, setLastRunScore] = useState(0);
  const [lastRunCoins, setLastRunCoins] = useState(0);

  // Save state on change
  useEffect(() => {
    localStorage.setItem('turbo_drifters_save', JSON.stringify(playerState));
  }, [playerState]);

  // Actions
  const startGame = () => setCurrentScreen(GameScreen.GAME);
  const openGarage = () => setCurrentScreen(GameScreen.GARAGE);
  const backToMenu = () => setCurrentScreen(GameScreen.MENU);

  const handleGameOver = (score: number, coinsEarned: number) => {
    setLastRunScore(score);
    setLastRunCoins(coinsEarned);
    
    setPlayerState(prev => ({
      ...prev,
      coins: prev.coins + coinsEarned,
      highScore: Math.max(prev.highScore, score)
    }));
    
    setCurrentScreen(GameScreen.GAME_OVER);
  };

  const handleBuyCar = (carId: CarType) => {
    const car = CARS[carId];
    if (playerState.coins >= car.price && !playerState.ownedCars.includes(carId)) {
      setPlayerState(prev => ({
        ...prev,
        coins: prev.coins - car.price,
        ownedCars: [...prev.ownedCars, carId],
        selectedCar: carId,
        selectedColor: car.color
      }));
    }
  };

  const handleSelectCar = (carId: CarType) => {
    if (playerState.ownedCars.includes(carId)) {
      setPlayerState(prev => ({
        ...prev,
        selectedCar: carId,
        selectedColor: CARS[carId].color // Reset to default color on switch, or keep user preference logic if expanded
      }));
    }
  };

  const handleSelectColor = (color: string) => {
    setPlayerState(prev => ({
      ...prev,
      selectedColor: color
    }));
  };

  return (
    <div className="w-full h-full bg-black overflow-hidden relative font-sans select-none">
      
      {currentScreen === GameScreen.MENU && (
        <MainMenu 
          onStart={startGame} 
          onGarage={openGarage}
          highScore={playerState.highScore}
          coins={playerState.coins}
        />
      )}

      {currentScreen === GameScreen.GARAGE && (
        <Garage 
          playerState={playerState}
          onBuyCar={handleBuyCar}
          onSelectCar={handleSelectCar}
          onSelectColor={handleSelectColor}
          onBack={backToMenu}
        />
      )}

      {currentScreen === GameScreen.GAME && (
        <GameCanvas 
          playerState={playerState} 
          onGameOver={handleGameOver}
          onPause={() => {}} // Could open a pause modal
        />
      )}

      {currentScreen === GameScreen.GAME_OVER && (
        <GameOver 
          score={lastRunScore}
          coins={lastRunCoins}
          onRestart={startGame}
          onHome={backToMenu}
        />
      )}

    </div>
  );
};

export default App;
