import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import type { Frame } from '../lib/types/Frame';

export class RenameFrameCommand implements Command {
  private frameId: string;
  private newName: string;
  private oldName: string;

  constructor(frameId: string, newName: string) {
    this.frameId = frameId;
    this.newName = newName;
    this.oldName = '';
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const frame = document.frames.find((f: Frame) => f.id === this.frameId);
    if (!frame) {
      return {
        newDocument: document,
        inverse: new RenameFrameCommand(this.frameId, ''),
      };
    }

    this.oldName = frame.name || '';
    const newFrames = document.frames.map((f: Frame) => {
      if (f.id === this.frameId) {
        return { ...f, name: this.newName };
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
      inverse: new RenameFrameCommand(this.frameId, this.oldName),
    };
  }

  inverse(): Command {
    return new RenameFrameCommand(this.frameId, this.oldName);
  }
}

