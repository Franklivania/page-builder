import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import type { Frame } from '../lib/types/Frame';

export class UpdateFrameContentCommand implements Command {
  private frameId: string;
  private newContent: string;
  private oldContent: string;

  constructor(frameId: string, newContent: string) {
    this.frameId = frameId;
    this.newContent = newContent;
    this.oldContent = '';
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const frame = document.frames.find((f: Frame) => f.id === this.frameId);
    if (!frame) {
      return {
        newDocument: document,
        inverse: new UpdateFrameContentCommand(this.frameId, ''),
      };
    }

    this.oldContent = frame.content || '';
    const newFrames = document.frames.map((f: Frame) => {
      if (f.id === this.frameId) {
        return { ...f, content: this.newContent };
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
      inverse: new UpdateFrameContentCommand(this.frameId, this.oldContent),
    };
  }

  inverse(): Command {
    return new UpdateFrameContentCommand(this.frameId, this.oldContent);
  }
}

