import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import { useDocumentStore } from '../stores/useDocumentStore';

export class ResizeFrameCommand implements Command {
  private frameId: string;
  private newWidth: number;
  private newHeight: number;
  private oldWidth: number;
  private oldHeight: number;

  constructor(frameId: string, newWidth: number, newHeight: number) {
    this.frameId = frameId;
    this.newWidth = newWidth;
    this.newHeight = newHeight;
    this.oldWidth = 0;
    this.oldHeight = 0;
  }

  execute(): Command {
    const store = useDocumentStore.getState();
    const document = store.document;

    const frame = document.frames.find((f) => f.id === this.frameId);
    if (!frame) {
      return new ResizeFrameCommand(this.frameId, 0, 0);
    }

    this.oldWidth = frame.width;
    this.oldHeight = frame.height;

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
    };

    useDocumentStore.setState({ document: newDocument });

    return new ResizeFrameCommand(this.frameId, this.oldWidth, this.oldHeight);
  }

  inverse(): Command {
    return new ResizeFrameCommand(this.frameId, this.oldWidth, this.oldHeight);
  }
}

