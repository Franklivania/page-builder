import type { Frame } from '../types/Frame';
import { calculateBounds } from './rect';

const MIN_SCALE = 0.08;
const MAX_SCALE = 3.0;

export function clampScale(scale: number): number {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
}

export function screenToCanvas(
  screenX: number,
  screenY: number,
  scale: number,
  translationX: number,
  translationY: number
): { x: number; y: number } {
  return {
    x: (screenX - translationX) / scale,
    y: (screenY - translationY) / scale,
  };
}

export function canvasToScreen(
  canvasX: number,
  canvasY: number,
  scale: number,
  translationX: number,
  translationY: number
): { x: number; y: number } {
  return {
    x: canvasX * scale + translationX,
    y: canvasY * scale + translationY,
  };
}

export function calculateCanvasBounds(frames: Frame[]): { minX: number; minY: number; maxX: number; maxY: number } {
  return calculateBounds(frames);
}

