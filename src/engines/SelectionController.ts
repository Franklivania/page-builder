import type { Command } from '../lib/types/Command';
import type { Frame } from '../lib/types/Frame';
import type { PointerEvent } from '../lib/types/Input';
import { useInteractionStore } from '../stores/useInteractionStore';
import { screenToCanvas } from '../lib/utils/pan-zoom';
import { rectContainsPoint } from '../lib/utils/rect';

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

  constructor(
    _onCommand: (command: Command) => void,
    getFrames: () => Frame[]
  ) {
    this.getFrames = getFrames;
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

      const interactionStore = useInteractionStore.getState();

      if (frame) {
        if (event.ctrlKey || event.metaKey) {
          interactionStore.toggleSelectedFrameId(frame.id);
        } else {
          interactionStore.setSelectedFrameIds([frame.id]);
        }
      } else {
        interactionStore.clearSelection();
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

