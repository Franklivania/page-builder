import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import type { Frame } from '../lib/types/Frame';
import { generateId } from '../lib/utils/id';
import { getNextFrameName } from '../lib/utils/frame-naming';

interface CreateImageParams {
  x: number;
  y: number;
  width?: number;
  height?: number;
  imageUrl?: string;
}

export class CreateImageCommand implements Command {
  private frameId: string;
  private params: CreateImageParams;

  constructor(params: CreateImageParams) {
    this.params = params;
    this.frameId = generateId();
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const frame: Frame = {
      id: this.frameId,
      name: getNextFrameName(document, 'image'),
      type: 'image',
      x: this.params.x,
      y: this.params.y,
      width: this.params.width || 200,
      height: this.params.height || 200,
      backgroundColor: '#f0f0f0',
      borderColor: '#cccccc',
      borderWidth: 1,
      borderRadius: 0,
      imageUrl: this.params.imageUrl,
    };

    const newDocument: Document = {
      ...document,
      frames: [...document.frames, frame],
      metadata: {
        ...document.metadata,
        updatedAt: Date.now(),
      },
    };

    return {
      newDocument,
      inverse: new DeleteImageCommand(this.frameId),
    };
  }

  inverse(): Command {
    return new DeleteImageCommand(this.frameId);
  }
}

class DeleteImageCommand implements Command {
  private frameId: string;
  private deletedFrame: Frame | null = null;

  constructor(frameId: string) {
    this.frameId = frameId;
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const frameIndex = document.frames.findIndex((f: Frame) => f.id === this.frameId);
    if (frameIndex === -1) {
      return {
        newDocument: document,
        inverse: new CreateImageCommand({ x: 0, y: 0 }),
      };
    }

    this.deletedFrame = document.frames[frameIndex];
    const newDocument: Document = {
      ...document,
      frames: document.frames.filter((f: Frame) => f.id !== this.frameId),
      metadata: {
        ...document.metadata,
        updatedAt: Date.now(),
      },
    };

    const inverse = this.deletedFrame
      ? new CreateImageCommand({
          x: this.deletedFrame.x,
          y: this.deletedFrame.y,
          width: this.deletedFrame.width,
          height: this.deletedFrame.height,
          imageUrl: this.deletedFrame.imageUrl,
        })
      : new CreateImageCommand({ x: 0, y: 0 });

    return {
      newDocument,
      inverse,
    };
  }

  inverse(): Command {
    if (this.deletedFrame) {
      return new CreateImageCommand({
        x: this.deletedFrame.x,
        y: this.deletedFrame.y,
        width: this.deletedFrame.width,
        height: this.deletedFrame.height,
        imageUrl: this.deletedFrame.imageUrl,
      });
    }
    return new CreateImageCommand({ x: 0, y: 0 });
  }
}

