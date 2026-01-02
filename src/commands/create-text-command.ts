import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import type { Frame } from '../lib/types/Frame';
import { generateId } from '../lib/utils/id';
import { getNextFrameName } from '../lib/utils/frame-naming';

interface CreateTextParams {
  x: number;
  y: number;
  width?: number;
  height?: number;
}

export class CreateTextCommand implements Command {
  private frameId: string;
  private params: CreateTextParams;

  constructor(params: CreateTextParams) {
    this.params = params;
    this.frameId = generateId();
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const frame: Frame = {
      id: this.frameId,
      name: getNextFrameName(document, 'text'),
      type: 'text',
      x: this.params.x,
      y: this.params.y,
      width: this.params.width || 200,
      height: this.params.height || 100,
      backgroundColor: 'transparent',
      borderColor: '#cccccc',
      borderWidth: 1,
      borderRadius: 0,
      content: 'Text',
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
      inverse: new DeleteTextCommand(this.frameId),
    };
  }

  inverse(): Command {
    return new DeleteTextCommand(this.frameId);
  }
}

class DeleteTextCommand implements Command {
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
        inverse: new CreateTextCommand({ x: 0, y: 0 }),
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
      ? new CreateTextCommand({
          x: this.deletedFrame.x,
          y: this.deletedFrame.y,
          width: this.deletedFrame.width,
          height: this.deletedFrame.height,
        })
      : new CreateTextCommand({ x: 0, y: 0 });

    return {
      newDocument,
      inverse,
    };
  }

  inverse(): Command {
    if (this.deletedFrame) {
      return new CreateTextCommand({
        x: this.deletedFrame.x,
        y: this.deletedFrame.y,
        width: this.deletedFrame.width,
        height: this.deletedFrame.height,
      });
    }
    return new CreateTextCommand({ x: 0, y: 0 });
  }
}

