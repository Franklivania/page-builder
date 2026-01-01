import type { Command } from '../lib/types/Command';
import type { CanvasState } from '../lib/types/Canvas';
import type { KeyboardEvent } from '../lib/types/Input';
import { useDocumentStore } from '../stores/useDocumentStore';
import { useInteractionStore } from '../stores/useInteractionStore';
import { MoveFrameCommand } from '../commands/move-frame-command';

const NUDGE_DISTANCE = 10;

/**
 * KeyboardController maps keyboard shortcuts to commands and actions.
 * 
 * Responsibilities:
 * - Cmd/Ctrl + Z → undo
 * - Cmd/Ctrl + Shift + Z → redo
 * - Arrow keys → nudge selected frames
 * - Alt + Arrow keys → nudge selected frames 3x distance
 * - Esc → cancel drag/clear selection
 * - Space → pan mode toggle (handled by PanZoomController)
 * 
 * Inputs:
 * - Keyboard events
 * - Current canvas state
 * - Callback for commands
 * 
 * Outputs:
 * - Commands via onCommand callback
 * - Direct store updates for undo/redo
 * 
 * Does NOT:
 * - Store persistent state
 * - Import React or Zustand directly
 * - Handle pan/zoom (delegates to PanZoomController)
 * - Handle frame creation
 */
export class KeyboardController {
  private onCommand: (command: Command) => void;
  private getState: () => CanvasState;

  constructor(
    onCommand: (command: Command) => void,
    getState: () => CanvasState
  ) {
    this.onCommand = onCommand;
    this.getState = getState;
  }

  handleKeyboardEvent(event: KeyboardEvent): void {
    if (event.type === 'keydown') {
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        this.handleUndo();
        if (event.preventDefault) event.preventDefault();
      } else if ((event.ctrlKey || event.metaKey) && (event.key === 'Z' || (event.key === 'z' && event.shiftKey))) {
        this.handleRedo();
        if (event.preventDefault) event.preventDefault();
      } else if (event.key === 'Escape') {
        this.handleEscape();
      } else if (event.key.startsWith('Arrow')) {
        this.handleArrowKey(event.key, event.altKey || false);
        if (event.preventDefault) event.preventDefault();
      }
    }
  }

  private handleUndo(): void {
    const store = useDocumentStore.getState();
    if (store.canUndo()) {
      store.undo();
    }
  }

  private handleRedo(): void {
    const store = useDocumentStore.getState();
    if (store.canRedo()) {
      store.redo();
    }
  }

  private handleEscape(): void {
    const interactionStore = useInteractionStore.getState();
    interactionStore.setIsDragging(false);
    interactionStore.clearSelection();
  }

  private handleArrowKey(key: string, altKey: boolean): void {
    const selectedIds = useInteractionStore.getState().selectedFrameIds;

    if (selectedIds.length === 0) return;

    const state = this.getState();
    const scale = state.scale;
    const multiplier = altKey ? 3 : 1;
    let deltaX = 0;
    let deltaY = 0;

    switch (key) {
      case 'ArrowLeft':
        deltaX = (-NUDGE_DISTANCE * multiplier) / scale;
        break;
      case 'ArrowRight':
        deltaX = (NUDGE_DISTANCE * multiplier) / scale;
        break;
      case 'ArrowUp':
        deltaY = (-NUDGE_DISTANCE * multiplier) / scale;
        break;
      case 'ArrowDown':
        deltaY = (NUDGE_DISTANCE * multiplier) / scale;
        break;
    }

    if (deltaX !== 0 || deltaY !== 0) {
      const command = new MoveFrameCommand(selectedIds, deltaX, deltaY);
      this.onCommand(command);
    }
  }

  destroy(): void {
    // Cleanup if needed
  }
}

