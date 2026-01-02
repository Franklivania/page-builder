import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';

export class MoveFrameCommand implements Command {
  private frameIds: string[];
  private deltaX: number;
  private deltaY: number;

  constructor(frameIds: string[], deltaX: number, deltaY: number) {
    this.frameIds = frameIds;
    this.deltaX = deltaX;
    this.deltaY = deltaY;
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const newFrames = document.frames.map((frame) => {
      if (this.frameIds.includes(frame.id)) {
        return {
          ...frame,
          x: frame.x + this.deltaX,
          y: frame.y + this.deltaY,
        };
      }
      return frame;
    });

    const newDocument: Document = {
      ...document,
      frames: newFrames,
      metadata: {
        ...document.metadata,
        updatedAt: Date.now(),
      },
    };

    return {
      newDocument,
      inverse: new MoveFrameCommand(this.frameIds, -this.deltaX, -this.deltaY),
    };
  }

  inverse(): Command {
    return new MoveFrameCommand(this.frameIds, -this.deltaX, -this.deltaY);
  }
}

