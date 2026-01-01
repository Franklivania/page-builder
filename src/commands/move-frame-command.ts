import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import { useDocumentStore } from '../stores/useDocumentStore';

export class MoveFrameCommand implements Command {
  private frameIds: string[];
  private deltaX: number;
  private deltaY: number;

  constructor(frameIds: string[], deltaX: number, deltaY: number) {
    this.frameIds = frameIds;
    this.deltaX = deltaX;
    this.deltaY = deltaY;
  }

  execute(): Command {
    const store = useDocumentStore.getState();
    const document = store.document;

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
    };

    useDocumentStore.setState({ document: newDocument });

    return new MoveFrameCommand(this.frameIds, -this.deltaX, -this.deltaY);
  }

  inverse(): Command {
    return new MoveFrameCommand(this.frameIds, -this.deltaX, -this.deltaY);
  }
}

