import type { Command } from '../lib/types/Command';
import type { Frame } from '../lib/types/Frame';
import type { Document } from '../lib/types/Document';
import { generateId } from '../lib/utils/id';
import { createFrameFromTemplate } from '../lib/services/frame-template-service';
import type { FrameTemplate } from '../lib/types/FrameTemplate';
import { useDocumentStore } from '../stores/useDocumentStore';

interface CreateFrameParams {
  x: number;
  y: number;
  width?: number;
  height?: number;
  template?: FrameTemplate;
}

export class CreateFrameCommand implements Command {
  private frameId: string;
  private params: CreateFrameParams;

  constructor(params: CreateFrameParams) {
    this.params = params;
    this.frameId = generateId();
  }

  execute(): Command {
    const store = useDocumentStore.getState();
    const document = store.document;

    let frame: Frame;

    if (this.params.template) {
      frame = createFrameFromTemplate(this.params.template, this.params.x, this.params.y);
    } else {
      frame = {
        id: this.frameId,
        x: this.params.x,
        y: this.params.y,
        width: this.params.width || 200,
        height: this.params.height || 200,
        backgroundColor: '#ffffff',
        borderColor: '#cccccc',
        borderWidth: 1,
        borderRadius: 0,
      };
    }

    const newDocument: Document = {
      ...document,
      frames: [...document.frames, frame],
    };

    useDocumentStore.setState({ document: newDocument });

    return new DeleteFrameCommand(this.frameId);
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

  execute(): Command {
    const store = useDocumentStore.getState();
    const document = store.document;

    const frameIndex = document.frames.findIndex((f: Frame) => f.id === this.frameId);
    if (frameIndex === -1) {
      return new CreateFrameCommand({ x: 0, y: 0 });
    }

    this.deletedFrame = document.frames[frameIndex];
    const newDocument: Document = {
      ...document,
      frames: document.frames.filter((f: Frame) => f.id !== this.frameId),
    };

    useDocumentStore.setState({ document: newDocument });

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

