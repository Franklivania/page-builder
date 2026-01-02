import type { Command } from '../lib/types/Command';
import type { CanvasState } from '../lib/types/Canvas';
import type { KeyboardEvent } from '../lib/types/Input';
import type { ToolType } from '../lib/types/FrameControls';
import { MoveFrameCommand } from '../commands/move-frame-command';
import { DeleteFrameCommand } from '../commands/delete-frame-command';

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
  private undo: () => void;
  private redo: () => void;
  private canUndo: () => boolean;
  private canRedo: () => boolean;
  private getSelectedFrameIds: () => string[];
  private setIsDragging: (isDragging: boolean) => void;
  private clearSelection: () => void;
  private getIsTypingInTextContainer: () => boolean;
  private getActiveTool: () => ToolType;
  private setActiveTool: (tool: ToolType) => void;

  constructor(
    onCommand: (command: Command) => void,
    getState: () => CanvasState,
    undo: () => void,
    redo: () => void,
    canUndo: () => boolean,
    canRedo: () => boolean,
    getSelectedFrameIds: () => string[],
    setIsDragging: (isDragging: boolean) => void,
    clearSelection: () => void,
    getIsTypingInTextContainer: () => boolean,
    getActiveTool: () => ToolType,
    setActiveTool: (tool: ToolType) => void
  ) {
    this.onCommand = onCommand;
    this.getState = getState;
    this.undo = undo;
    this.redo = redo;
    this.canUndo = canUndo;
    this.canRedo = canRedo;
    this.getSelectedFrameIds = getSelectedFrameIds;
    this.setIsDragging = setIsDragging;
    this.clearSelection = clearSelection;
    this.getIsTypingInTextContainer = getIsTypingInTextContainer;
    this.getActiveTool = getActiveTool;
    this.setActiveTool = setActiveTool;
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
      } else if (event.key === 'f' || event.key === 'F') {
        if (!this.getIsTypingInTextContainer()) {
          this.handleToolToggle('frame');
          if (event.preventDefault) event.preventDefault();
        }
      } else if (event.key === 't' || event.key === 'T') {
        if (!this.getIsTypingInTextContainer()) {
          this.handleToolToggle('text');
          if (event.preventDefault) event.preventDefault();
        }
      } else if (event.key === 'i' || event.key === 'I') {
        if (!this.getIsTypingInTextContainer()) {
          this.handleToolToggle('image');
          if (event.preventDefault) event.preventDefault();
        }
      } else if (event.key === 'Backspace' || event.key === 'Delete') {
        if (!this.getIsTypingInTextContainer()) {
          this.handleDelete();
          if (event.preventDefault) event.preventDefault();
        }
      }
    }
  }

  private handleDelete(): void {
    const selectedIds = this.getSelectedFrameIds();
    if (selectedIds.length > 0) {
      const command = new DeleteFrameCommand(selectedIds);
      this.onCommand(command);
      this.clearSelection();
    }
  }

  private handleToolToggle(tool: ToolType): void {
    const currentTool = this.getActiveTool();
    if (currentTool === tool) {
      this.setActiveTool(null);
    } else {
      this.setActiveTool(tool);
    }
  }

  private handleUndo(): void {
    if (this.canUndo()) {
      this.undo();
    }
  }

  private handleRedo(): void {
    if (this.canRedo()) {
      this.redo();
    }
  }

  private handleEscape(): void {
    this.setIsDragging(false);
    this.clearSelection();
  }

  private handleArrowKey(key: string, altKey: boolean): void {
    const selectedIds = this.getSelectedFrameIds();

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

