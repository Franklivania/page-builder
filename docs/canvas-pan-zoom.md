# Canvas Engine & Pan/Zoom

## Overview

The Canvas Engine is the central coordinator for all canvas interactions. It manages the canvas coordinate system, scale, translation, and routes input events to appropriate controllers.

## Usage

### Pan

**Mouse:**
- Middle mouse button drag → pan canvas
- Space + left mouse drag → pan canvas

**Trackpad:**
- Two-finger pan gesture → pan canvas

**Wheel:**
- Scroll wheel (without modifiers) → pan canvas

### Zoom

**Mouse:**
- Ctrl/Cmd + Scroll wheel → zoom in/out (centered on pointer)
- Ctrl/Cmd + Plus (+) → zoom in
- Ctrl/Cmd + Minus (-) → zoom out
- Ctrl/Cmd + 0 → reset zoom to 100%

**Trackpad:**
- Pinch gesture → zoom in/out

### Zoom Constraints

- Minimum zoom: 8% (0.08)
- Maximum zoom: 300% (3.0)
- Zoom is always clamped within these bounds

## Implementation

### CanvasEngine

**Location:** `src/engines/CanvasEngine.ts`

**Responsibilities:**
- Maintains canvas scale (0.08-3.0, clamped)
- Maintains canvas translation (x, y)
- Calculates canvas bounds from frames
- Routes input events to appropriate controllers
- Applies transforms for rendering

**Key Methods:**
- `getState()`: Returns current canvas state (scale, translation)
- `updateFrames(frames)`: Updates frame data for bounds calculation
- `updateTransform(newState)`: Updates canvas transform
- `getCanvasBounds()`: Calculates canvas bounds from frames
- `handlePointerEvent(event)`: Routes pointer events to controllers
- `handleKeyboardEvent(event)`: Routes keyboard events to controllers
- `handleWheelEvent(event)`: Routes wheel events to controllers

### PanZoomController

**Location:** `src/engines/PanZoomController.ts`

**Responsibilities:**
- Handles all pan and zoom interactions
- Manages transient pan state
- Converts screen coordinates to canvas coordinates

**Key Methods:**
- `handlePointerEvent(event)`: Processes pointer events for panning
- `handleKeyboardEvent(event)`: Processes keyboard shortcuts for zoom
- `handleWheelEvent(event)`: Processes wheel events for zoom/pan

**Coordinate Transformation:**
- Uses `screenToCanvas()` utility to convert screen coordinates to canvas space
- Zoom is centered on pointer position for intuitive behavior
- Pan updates translation while maintaining scale

### Utilities

**Location:** `src/lib/utils/pan-zoom.ts`

**Functions:**
- `clampScale(scale)`: Enforces 0.08 to 3.0 bounds
- `screenToCanvas(x, y, scale, tx, ty)`: Converts screen to canvas coordinates
- `canvasToScreen(x, y, scale, tx, ty)`: Converts canvas to screen coordinates
- `calculateCanvasBounds(frames)`: Calculates bounding box from frames

## Data Flow

```
User Input → CanvasEngine → PanZoomController → updateTransform() → Canvas State → React Render
```

## State Management

Canvas state is runtime-only and never persisted:
- Scale: Current zoom level (0.08 - 3.0)
- TranslationX: Horizontal pan offset
- TranslationY: Vertical pan offset

State is emitted via `onStateChange` callback to React components for rendering.

