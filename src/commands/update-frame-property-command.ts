import type { Command } from '../lib/types/Command';
import type { Document } from '../lib/types/Document';
import type { Frame } from '../lib/types/Frame';

type FrameProperty = 
  | 'x' 
  | 'y' 
  | 'width' 
  | 'height' 
  | 'backgroundColor' 
  | 'borderColor' 
  | 'borderWidth' 
  | 'borderRadius'
  | 'opacity'
  | 'zIndex';

export class UpdateFramePropertyCommand implements Command {
  private frameIds: string[];
  private property: FrameProperty;
  private newValue: number | string;
  private oldValues: Map<string, number | string>;
  private isInverse: boolean;

  constructor(frameIds: string[], property: FrameProperty, newValue: number | string, oldValues?: Map<string, number | string>, isInverse: boolean = false) {
    this.frameIds = frameIds;
    this.property = property;
    this.newValue = newValue;
    this.oldValues = oldValues || new Map();
    this.isInverse = isInverse;
  }

  execute(document: Document): { newDocument: Document; inverse: Command } {
    const oldValuesMap = new Map<string, number | string>();
    
    const newFrames = document.frames.map((frame: Frame) => {
      if (this.frameIds.includes(frame.id)) {
        const currentValue = (frame as any)[this.property];
        const defaultValue = this.getDefaultValue();
        const oldValue = currentValue !== undefined ? currentValue : defaultValue;
        
        if (!this.isInverse) {
          oldValuesMap.set(frame.id, oldValue);
        } else {
          const storedOldValue = this.oldValues.get(frame.id);
          if (storedOldValue !== undefined) {
            oldValuesMap.set(frame.id, storedOldValue);
          } else {
            oldValuesMap.set(frame.id, oldValue);
          }
        }
        
        return {
          ...frame,
          [this.property]: this.newValue,
        };
      }
      return frame;
    });

    const newDocument: Document = {
      ...document,
      frames: newFrames,
      metadata: {
        ...document.metadata,
        updatedAt: Date.now(),
      },
    };

    const firstFrameId = this.frameIds[0];
    const inverseValue = oldValuesMap.get(firstFrameId) || this.getDefaultValue();
    const inverse = new UpdateFramePropertyCommand(
      this.frameIds,
      this.property,
      inverseValue,
      oldValuesMap,
      false
    );

    return {
      newDocument,
      inverse,
    };
  }

  private getDefaultValue(): number | string {
    if (this.property === 'opacity') return 1;
    if (this.property === 'zIndex') return 0;
    if (this.property === 'borderWidth') return 1;
    if (this.property === 'borderRadius') return 0;
    if (this.property === 'backgroundColor') return '#ffffff';
    if (this.property === 'borderColor') return '#cccccc';
    return 0;
  }

  inverse(): Command {
    const firstFrameId = this.frameIds[0];
    const inverseValue = this.oldValues.get(firstFrameId) || this.getDefaultValue();
    return new UpdateFramePropertyCommand(
      this.frameIds,
      this.property,
      inverseValue,
      new Map(this.oldValues),
      true
    );
  }
}

