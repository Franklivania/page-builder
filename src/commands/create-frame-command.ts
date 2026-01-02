import type { Command } from '../lib/types/Command';
import type { Frame } from '../lib/types/Frame';
import type { Document } from '../lib/types/Document';
import type { FrameType } from '../lib/types/Frame';
import { generateId } from '../lib/utils/id';
import { createFrameFromTemplate } from '../lib/services/frame-template-service';
import type { FrameTemplate } from '../lib/types/FrameTemplate';
import { getNextFrameName } from '../lib/utils/frame-naming';

interface CreateFrameParams {
  x: number;
  y: number;
  width?: number;
  height?: number;
  template?: FrameTemplate;
  type?: FrameType;
  name?: string;
}

export class CreateFrameCommand implements Command {
  private frameId: string;
  private params: CreateFrameParams;

  constructor(params: CreateFrameParams) {
    this.params = params;
    this.frameId = generateId();
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    let frame: Frame;
    const frameType = this.params.type || 'frame';

    if (this.params.template) {
      frame = createFrameFromTemplate(this.params.template, this.params.x, this.params.y, document);
      this.frameId = frame.id;
      frame.name = this.params.name || frame.name;
      frame.type = frameType;
    } else {
      frame = {
        id: this.frameId,
        name: this.params.name || getNextFrameName(document, frameType),
        type: frameType,
        x: this.params.x,
        y: this.params.y,
        width: this.params.width || 100,
        height: this.params.height || 100,
        backgroundColor: '#ffffff',
        borderColor: '#cccccc',
        borderWidth: 1,
        borderRadius: 0,
      };
    }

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
      inverse: new DeleteFrameCommand(this.frameId),
    };
  }

  inverse(): Command {
    return new DeleteFrameCommand(this.frameId);
  }
}

class DeleteFrameCommand implements Command {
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
        inverse: new CreateFrameCommand({ x: 0, y: 0 }),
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
      ? new CreateFrameCommand({
          x: this.deletedFrame.x,
          y: this.deletedFrame.y,
          width: this.deletedFrame.width,
          height: this.deletedFrame.height,
        })
      : new CreateFrameCommand({ x: 0, y: 0 });

    return {
      newDocument,
      inverse,
    };
  }

  inverse(): Command {
    if (this.deletedFrame) {
      return new CreateFrameCommand({
        x: this.deletedFrame.x,
        y: this.deletedFrame.y,
        width: this.deletedFrame.width,
        height: this.deletedFrame.height,
      });
    }
    return new CreateFrameCommand({ x: 0, y: 0 });
  }
}

