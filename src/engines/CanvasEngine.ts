import type { CanvasState, CanvasBounds } from '../lib/types/Canvas';
import type { Frame } from '../lib/types/Frame';
import type { PointerEvent, KeyboardEvent, WheelEvent } from '../lib/types/Input';
import { clampScale, calculateCanvasBounds } from '../lib/utils/pan-zoom';
import { PanZoomController } from './PanZoomController';
import { DragController } from './DragController';
import { SelectionController } from './SelectionController';
import { KeyboardController } from './KeyboardController';

/**
 * CanvasEngine coordinates all canvas interactions and maintains canvas state.
 * 
 * Responsibilities:
 * - Maintains canvas scale (0.08-3.0, clamped) and translation
 * - Calculates canvas bounds from frames
 * - Routes input events to appropriate controllers
 * - Applies transforms for rendering
 * 
 * Inputs:
 * - Pointer, keyboard, and wheel events
 * - Frame data for bounds calculation
 * - Callbacks for commands and state changes
 * 
 * Outputs:
 * - Canvas state (scale, translation)
 * - Commands via onCommand callback
 * - State change notifications via onStateChange callback
 * 
 * Does NOT:
 * - Store persistent data
 * - Import React or Zustand directly
 * - Mutate stores directly
 * - Calculate layout or perform DOM operations
 */
export class CanvasEngine {
  private state: CanvasState;
  private panZoomController: PanZoomController;
  private dragController: DragController;
  private selectionController: SelectionController;
  private keyboardController: KeyboardController;
  private onCommand: (command: any) => void;
  private onStateChange: (state: CanvasState) => void;
  private frames: Frame[] = [];

  constructor(
    onCommand: (command: any) => void,
    onStateChange: (state: CanvasState) => void
  ) {
    this.state = {
      scale: 1.0,
      translationX: 0,
      translationY: 0,
    };
    this.onCommand = onCommand;
    this.onStateChange = onStateChange;

    this.panZoomController = new PanZoomController(
      (state) => this.updateTransform(state),
      () => this.getState()
    );

    this.dragController = new DragController(
      (command) => this.onCommand(command),
      () => this.getState(),
      () => this.frames
    );

    this.selectionController = new SelectionController(
      (command) => this.onCommand(command),
      () => this.frames
    );
    this.selectionController.setGetState(() => this.getState());

    this.keyboardController = new KeyboardController(
      (command) => this.onCommand(command),
      () => this.getState()
    );
  }

  getState(): CanvasState {
    return { ...this.state };
  }

  updateFrames(frames: Frame[]): void {
    this.frames = frames;
  }

  updateTransform(newState: Partial<CanvasState>): void {
    if (newState.scale !== undefined) {
      this.state.scale = clampScale(newState.scale);
    }
    if (newState.translationX !== undefined) {
      this.state.translationX = newState.translationX;
    }
    if (newState.translationY !== undefined) {
      this.state.translationY = newState.translationY;
    }
    this.onStateChange(this.getState());
  }

  getCanvasBounds(): CanvasBounds {
    return calculateCanvasBounds(this.frames);
  }

  handlePointerEvent(event: PointerEvent): void {
    this.panZoomController.handlePointerEvent(event);
    this.dragController.handlePointerEvent(event);
    this.selectionController.handlePointerEvent(event);
  }

  handleKeyboardEvent(event: KeyboardEvent): void {
    this.keyboardController.handleKeyboardEvent(event);
    this.panZoomController.handleKeyboardEvent(event);
  }

  handleWheelEvent(event: WheelEvent): void {
    this.panZoomController.handleWheelEvent(event);
  }

  destroy(): void {
    this.panZoomController.destroy();
    this.dragController.destroy();
    this.selectionController.destroy();
    this.keyboardController.destroy();
  }
}

