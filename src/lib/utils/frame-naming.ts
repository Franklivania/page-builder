import type { Document } from '../types/Document';

export function getNextFrameName(document: Document, type: 'frame' | 'text' | 'image' = 'frame'): string {
  const frames = document.frames.filter((f) => f.type === type);
  const baseName = type === 'frame' ? 'Frame' : type === 'text' ? 'Text' : 'Image';
  
  if (frames.length === 0) {
    return `${baseName} 1`;
  }

  const namePattern = new RegExp(`^${baseName} (\\d+)$`);
  const numbers = frames
    .map((f) => {
      const match = f.name && f.name.match(namePattern);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => n > 0)
    .sort((a, b) => b - a);

  if (numbers.length === 0) {
    return `${baseName} 1`;
  }

  return `${baseName} ${numbers[0] + 1}`;
}

