import type { Command } from '../lib/types/Command';
import type { Frame } from '../lib/types/Frame';
import type { PointerEvent } from '../lib/types/Input';
import type { ToolType } from '../lib/types/FrameControls';
import { screenToCanvas } from '../lib/utils/pan-zoom';
import { rectContainsPoint } from '../lib/utils/rect';
import { CreateFrameCommand } from '../commands/create-frame-command';
import { CreateTextCommand } from '../commands/create-text-command';
import { CreateImageCommand } from '../commands/create-image-command';

/**
 * SelectionController handles frame selection logic.
 * 
 * Responsibilities:
 * - Click → select/deselect frame
 * - Cmd/Ctrl + click → toggle selection
 * - Clears selection on canvas click
 * - Box selection (stubbed for future)
 * 
 * Inputs:
 * - Pointer events
 * - Current canvas state
 * - Frame data
 * - Callback for commands
 * 
 * Outputs:
 * - Selection updates via interaction store
 * 
 * Does NOT:
 * - Store persistent state
 * - Import React or Zustand directly
 * - Mutate stores directly (uses interaction store)
 * - Handle dragging or panning
 */
export class SelectionController {
  private getFrames: () => Frame[];
  private getState: (() => { scale: number; translationX: number; translationY: number }) | null = null;
  private setSelectedFrameIds: (ids: string[]) => void;
  private toggleSelectedFrameId: (id: string) => void;
  private clearSelection: () => void;
  private onCommand: (command: Command) => void;
  private getActiveTool: () => ToolType;
  private getSelectedTemplate: (() => import('../lib/types/FrameTemplate').FrameTemplate | null) | null = null;
  private setSelectedTemplate: ((template: import('../lib/types/FrameTemplate').FrameTemplate | null) => void) | null = null;

  constructor(
    onCommand: (command: Command) => void,
    getFrames: () => Frame[],
    setSelectedFrameIds: (ids: string[]) => void,
    toggleSelectedFrameId: (id: string) => void,
    clearSelection: () => void,
    getActiveTool: () => ToolType
  ) {
    this.onCommand = onCommand;
    this.getFrames = getFrames;
    this.setSelectedFrameIds = setSelectedFrameIds;
    this.toggleSelectedFrameId = toggleSelectedFrameId;
    this.clearSelection = clearSelection;
    this.getActiveTool = getActiveTool;
  }

  setGetSelectedTemplate(getSelectedTemplate: () => import('../lib/types/FrameTemplate').FrameTemplate | null): void {
    this.getSelectedTemplate = getSelectedTemplate;
  }

  setSetSelectedTemplate(setSelectedTemplate: (template: import('../lib/types/FrameTemplate').FrameTemplate | null) => void): void {
    this.setSelectedTemplate = setSelectedTemplate;
  }

  setGetState(getState: () => { scale: number; translationX: number; translationY: number }): void {
    this.getState = getState;
  }

  handlePointerEvent(event: PointerEvent): void {
    if (event.type === 'pointerdown' && event.button === 0) {
      if (!this.getState) return;

      const state = this.getState();
      if (!state) return;
      
      const canvasPoint = screenToCanvas(event.x, event.y, state.scale, state.translationX, state.translationY);
      const frame = this.findFrameAtPoint(canvasPoint.x, canvasPoint.y);
      const activeTool = this.getActiveTool();

      if (frame) {
        if (activeTool) {
          return;
        }
        if (event.ctrlKey || event.metaKey) {
          this.toggleSelectedFrameId(frame.id);
        } else {
          this.setSelectedFrameIds([frame.id]);
        }
      } else {
        if (activeTool === 'frame') {
          const template = this.getSelectedTemplate ? this.getSelectedTemplate() : null;
          const command = new CreateFrameCommand({
            x: canvasPoint.x,
            y: canvasPoint.y,
            template: template || undefined,
            type: 'frame',
          });
          this.onCommand(command);
          if (template && this.setSelectedTemplate) {
            this.setSelectedTemplate(null);
          }
          return;
        } else if (activeTool === 'text') {
          const command = new CreateTextCommand({
            x: canvasPoint.x,
            y: canvasPoint.y,
          });
          this.onCommand(command);
          return;
        } else if (activeTool === 'image') {
          const command = new CreateImageCommand({
            x: canvasPoint.x,
            y: canvasPoint.y,
          });
          this.onCommand(command);
          return;
        }
        this.clearSelection();
      }
    }
  }

  private findFrameAtPoint(x: number, y: number): Frame | null {
    const frames = this.getFrames();

    for (let i = frames.length - 1; i >= 0; i--) {
      const frame = frames[i];
      if (rectContainsPoint(frame, x, y)) {
        return frame;
      }
    }

    return null;
  }

  destroy(): void {
    // Cleanup if needed
  }
}

