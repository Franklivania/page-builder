import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import type { Frame } from '../lib/types/Frame';

export class DeleteFrameCommand implements Command {
  private frameIds: string[];
  private deletedFrames: Frame[];

  constructor(frameIds: string[]) {
    this.frameIds = frameIds;
    this.deletedFrames = [];
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    this.deletedFrames = document.frames.filter((f: Frame) => this.frameIds.includes(f.id));
    
    const newDocument: Document = {
      ...document,
      frames: document.frames.filter((f: Frame) => !this.frameIds.includes(f.id)),
      metadata: {
        ...document.metadata,
        updatedAt: Date.now(),
      },
    };

    return {
      newDocument,
      inverse: new RestoreFramesCommand(this.deletedFrames),
    };
  }

  inverse(): Command {
    return new RestoreFramesCommand(this.deletedFrames);
  }
}

class RestoreFramesCommand implements Command {
  private frames: Frame[];

  constructor(frames: Frame[]) {
    this.frames = frames;
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const frameIds = this.frames.map((f) => f.id);
    const newDocument: Document = {
      ...document,
      frames: [...document.frames, ...this.frames],
      metadata: {
        ...document.metadata,
        updatedAt: Date.now(),
      },
    };

    return {
      newDocument,
      inverse: new DeleteFrameCommand(frameIds),
    };
  }

  inverse(): Command {
    return new DeleteFrameCommand(this.frames.map((f) => f.id));
  }
}

