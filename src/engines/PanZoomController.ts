import type { CanvasState } from '../lib/types/Canvas';
import type { PointerEvent, KeyboardEvent, WheelEvent } from '../lib/types/Input';
import { clampScale, screenToCanvas } from '../lib/utils/pan-zoom';

/**
 * PanZoomController handles all pan and zoom interactions.
 * 
 * Responsibilities:
 * - Middle mouse drag → pan
 * - Wheel + Ctrl/Cmd → zoom (centered on pointer)
 * - Two-finger pan (trackpad) → pan
 * - Pinch zoom → zoom
 * - Space + drag → pan mode
 * - Cmd/Ctrl + +/- → zoom in/out
 * - Cmd/Ctrl + 0 → reset zoom
 * 
 * Inputs:
 * - Pointer, keyboard, and wheel events
 * - Current canvas state
 * - Callback to update transform
 * 
 * Outputs:
 * - Transform updates via updateTransform callback
 * 
 * Does NOT:
 * - Store persistent state
 * - Import React or Zustand
 * - Mutate stores directly
 * - Handle frame selection or dragging
 */
export class PanZoomController {
  private isPanning: boolean = false;
  private panStartX: number = 0;
  private panStartY: number = 0;
  private panStartTranslationX: number = 0;
  private panStartTranslationY: number = 0;
  private spacePressed: boolean = false;
  private updateTransform: (state: Partial<CanvasState>) => void;
  private getState: () => CanvasState;

  constructor(
    updateTransform: (state: Partial<CanvasState>) => void,
    getState: () => CanvasState
  ) {
    this.updateTransform = updateTransform;
    this.getState = getState;
  }

  handlePointerEvent(event: PointerEvent): void {
    if (event.type === 'pointerdown') {
      if (event.button === 1 || (event.button === 0 && this.spacePressed)) {
        this.startPan(event.x, event.y);
      }
    } else if (event.type === 'pointermove') {
      if (this.isPanning) {
        this.updatePan(event.x, event.y);
      }
    } else if (event.type === 'pointerup') {
      if (event.button === 1 || (event.button === 0 && this.spacePressed)) {
        this.endPan();
      }
    }
  }

  handleKeyboardEvent(event: KeyboardEvent): void {
    if (event.type === 'keydown') {
      if (event.key === ' ') {
        this.spacePressed = true;
        if (event.preventDefault) event.preventDefault();
      } else if ((event.ctrlKey || event.metaKey) && event.key === '=') {
        this.zoomIn();
        if (event.preventDefault) event.preventDefault();
      } else if ((event.ctrlKey || event.metaKey) && event.key === '-') {
        this.zoomOut();
        if (event.preventDefault) event.preventDefault();
      } else if ((event.ctrlKey || event.metaKey) && event.key === '0') {
        this.resetZoom();
        if (event.preventDefault) event.preventDefault();
      }
    } else if (event.type === 'keyup') {
      if (event.key === ' ') {
        this.spacePressed = false;
      }
    }
  }

  handleWheelEvent(event: WheelEvent): void {
    if (event.ctrlKey || event.metaKey) {
      const state = this.getState();
      const canvasPoint = screenToCanvas(event.x, event.y, state.scale, state.translationX, state.translationY);
      const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
      const newScale = clampScale(state.scale * zoomFactor);

      const newTranslationX = event.x - canvasPoint.x * newScale;
      const newTranslationY = event.y - canvasPoint.y * newScale;

      this.updateTransform({
        scale: newScale,
        translationX: newTranslationX,
        translationY: newTranslationY,
      });

      if (event.preventDefault) event.preventDefault();
    } else {
      const state = this.getState();
      this.updateTransform({
        translationX: state.translationX - event.deltaX,
        translationY: state.translationY - event.deltaY,
      });
    }
  }

  private startPan(x: number, y: number): void {
    this.isPanning = true;
    this.panStartX = x;
    this.panStartY = y;
    const state = this.getState();
    this.panStartTranslationX = state.translationX;
    this.panStartTranslationY = state.translationY;
  }

  private updatePan(x: number, y: number): void {
    if (!this.isPanning) return;

    const deltaX = x - this.panStartX;
    const deltaY = y - this.panStartY;

    this.updateTransform({
      translationX: this.panStartTranslationX + deltaX,
      translationY: this.panStartTranslationY + deltaY,
    });
  }

  private endPan(): void {
    this.isPanning = false;
  }

  private zoomIn(): void {
    const state = this.getState();
    this.updateTransform({
      scale: clampScale(state.scale * 1.2),
    });
  }

  private zoomOut(): void {
    const state = this.getState();
    this.updateTransform({
      scale: clampScale(state.scale * 0.8),
    });
  }

  private resetZoom(): void {
    this.updateTransform({
      scale: 1.0,
      translationX: 0,
      translationY: 0,
    });
  }

  destroy(): void {
    this.isPanning = false;
    this.spacePressed = false;
  }
}

