import type { Command } from '../lib/types/Command';
import type { Frame } from '../lib/types/Frame';
import type { CanvasState } from '../lib/types/Canvas';
import type { PointerEvent } from '../lib/types/Input';
import { MoveFrameCommand } from '../commands/move-frame-command';
import { screenToCanvas } from '../lib/utils/pan-zoom';
import { rectContainsPoint } from '../lib/utils/rect';

/**
 * DragController manages the drag lifecycle for frames.
 * 
 * Responsibilities:
 * - Detects drag intent (threshold-based)
 * - Tracks drag delta (screen space)
 * - Converts to canvas space
 * - Emits move commands on commit
 * - Supports multi-frame drag
 * 
 * Inputs:
 * - Pointer events
 * - Current canvas state
 * - Frame data
 * - Callback for commands
 * 
 * Outputs:
 * - Move commands via onCommand callback
 * 
 * Does NOT:
 * - Store persistent state
 * - Import React or Zustand
 * - Mutate stores directly
 * - Handle selection (receives selected frame IDs)
 */
export class DragController {
  private isDragging: boolean = false;
  private dragStartX: number = 0;
  private dragStartY: number = 0;
  private draggedFrameIds: string[] = [];
  private onCommand: (command: Command) => void;
  private getState: () => CanvasState;
  private getFrames: () => Frame[];
  private getSelectedFrameIds: () => string[];
  private setIsDragging: (isDragging: boolean) => void;

  constructor(
    onCommand: (command: Command) => void,
    getState: () => CanvasState,
    getFrames: () => Frame[],
    getSelectedFrameIds: () => string[],
    setIsDragging: (isDragging: boolean) => void
  ) {
    this.onCommand = onCommand;
    this.getState = getState;
    this.getFrames = getFrames;
    this.getSelectedFrameIds = getSelectedFrameIds;
    this.setIsDragging = setIsDragging;
  }

  handlePointerEvent(event: PointerEvent): void {
    if (event.type === 'pointerdown' && event.button === 0) {
      const frame = this.findFrameAtPoint(event.x, event.y);
      if (frame) {
        this.startDrag(event.x, event.y, frame.id);
      }
    } else if (event.type === 'pointermove') {
      if (this.isDragging) {
        this.updateDrag(event.x, event.y);
      }
    } else if (event.type === 'pointerup') {
      if (this.isDragging) {
        this.commitDrag(event.x, event.y);
      }
    }
  }

  private findFrameAtPoint(x: number, y: number): Frame | null {
    const state = this.getState();
    const frames = this.getFrames();
    const canvasPoint = screenToCanvas(x, y, state.scale, state.translationX, state.translationY);

    for (let i = frames.length - 1; i >= 0; i--) {
      const frame = frames[i];
      if (rectContainsPoint(frame, canvasPoint.x, canvasPoint.y)) {
        return frame;
      }
    }

    return null;
  }

  private startDrag(x: number, y: number, frameId: string): void {
    const selectedIds = this.getSelectedFrameIds();

    this.draggedFrameIds = selectedIds.includes(frameId) ? selectedIds : [frameId];
    this.dragStartX = x;
    this.dragStartY = y;

    this.isDragging = true;
    this.setIsDragging(true);
  }

  private updateDrag(_x: number, _y: number): void {
    if (!this.isDragging) return;
    // Drag preview is handled by transient state, not commands
    // Commands are only emitted on commit
  }

  private commitDrag(x: number, y: number): void {
    if (!this.isDragging) return;

    const canvasState = this.getState();
    const deltaX = x - this.dragStartX;
    const deltaY = y - this.dragStartY;
    const canvasDeltaX = deltaX / canvasState.scale;
    const canvasDeltaY = deltaY / canvasState.scale;

    if (Math.abs(canvasDeltaX) > 0 || Math.abs(canvasDeltaY) > 0) {
      const command = new MoveFrameCommand(this.draggedFrameIds, canvasDeltaX, canvasDeltaY);
      this.onCommand(command);
    }

    this.setIsDragging(false);

    this.isDragging = false;
    this.draggedFrameIds = [];
  }

  destroy(): void {
    this.isDragging = false;
    this.draggedFrameIds = [];
  }
}

