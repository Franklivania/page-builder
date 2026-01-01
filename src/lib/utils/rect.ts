import type { Frame } from '../types/Frame';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function rectContainsPoint(rect: Rect, x: number, y: number): boolean {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

export function rectsIntersect(rect1: Rect, rect2: Rect): boolean {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
}

export function calculateBounds(frames: Frame[]): { minX: number; minY: number; maxX: number; maxY: number } {
  if (frames.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  }

  let minX = frames[0].x;
  let minY = frames[0].y;
  let maxX = frames[0].x + frames[0].width;
  let maxY = frames[0].y + frames[0].height;

  for (const frame of frames) {
    minX = Math.min(minX, frame.x);
    minY = Math.min(minY, frame.y);
    maxX = Math.max(maxX, frame.x + frame.width);
    maxY = Math.max(maxY, frame.y + frame.height);
  }

  return { minX, minY, maxX, maxY };
}

