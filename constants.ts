import { CarConfig, CarType } from './types';

export const CANVAS_WIDTH = 400; // Logical width, scaled by CSS
export const CANVAS_HEIGHT = 800; // Logical height

export const LANE_WIDTH = 80;
export const ROAD_WIDTH = LANE_WIDTH * 4;
export const ROAD_X_START = (CANVAS_WIDTH - ROAD_WIDTH) / 2;

export const CARS: Record<CarType, CarConfig> = {
  [CarType.RACER]: {
    id: CarType.RACER,
    name: 'Street Racer',
    price: 0,
    speed: 1.0,
    handling: 1.0,
    color: '#ef4444', // Red-500
  },
  [CarType.MUSCLE]: {
    id: CarType.MUSCLE,
    name: 'Muscle GT',
    price: 500,
    speed: 1.2,
    handling: 0.8,
    color: '#eab308', // Yellow-500
  },
  [CarType.SUPER]: {
    id: CarType.SUPER,
    name: 'Neon X',
    price: 1500,
    speed: 1.5,
    handling: 1.2,
    color: '#06b6d4', // Cyan-500
  },
};

export const COLORS = [
  '#ef4444', // Red
  '#3b82f6', // Blue
  '#22c55e', // Green
  '#eab308', // Yellow
  '#a855f7', // Purple
  '#ec4899', // Pink
  '#ffffff', // White
  '#171717', // Black
];
