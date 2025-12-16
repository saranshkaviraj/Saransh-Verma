export enum GameScreen {
  MENU = 'MENU',
  GARAGE = 'GARAGE',
  GAME = 'GAME',
  GAME_OVER = 'GAME_OVER',
}

export enum CarType {
  RACER = 'RACER',
  MUSCLE = 'MUSCLE',
  SUPER = 'SUPER',
}

export interface CarConfig {
  id: CarType;
  name: string;
  price: number;
  speed: number;
  handling: number;
  color: string;
}

export interface PlayerState {
  coins: number;
  highScore: number;
  ownedCars: CarType[];
  selectedCar: CarType;
  selectedColor: string;
}

export interface GameEntity {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  color: string;
  type?: 'enemy' | 'coin' | 'road_line';
  lane?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}
