import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';

export class ResizeFrameCommand implements Command {
  private frameId: string;
  private newWidth: number;
  private newHeight: number;
  private oldWidth: number;
  private oldHeight: number;

  constructor(frameId: string, newWidth: number, newHeight: number, oldWidth?: number, oldHeight?: number) {
    this.frameId = frameId;
    this.newWidth = newWidth;
    this.newHeight = newHeight;
    this.oldWidth = oldWidth ?? 0;
    this.oldHeight = oldHeight ?? 0;
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const frame = document.frames.find((f) => f.id === this.frameId);
    if (!frame) {
      return {
        newDocument: document,
        inverse: new ResizeFrameCommand(this.frameId, 0, 0),
      };
    }

    const savedOldWidth = this.oldWidth || frame.width;
    const savedOldHeight = this.oldHeight || frame.height;

    const newFrames = document.frames.map((f) => {
      if (f.id === this.frameId) {
        return {
          ...f,
          width: this.newWidth,
          height: this.newHeight,
        };
      }
      return f;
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
      inverse: new ResizeFrameCommand(this.frameId, savedOldWidth, savedOldHeight),
    };
  }

  inverse(): Command {
    return new ResizeFrameCommand(this.frameId, this.oldWidth, this.oldHeight);
  }
}

