# Drag & Drop

## Overview

The drag system allows users to move frames on the canvas by clicking and dragging. The system uses an intent-based approach with no DOM mutations during drag.

## Usage

### Dragging Frames

1. **Start Drag**: Click and hold on a frame
2. **Drag**: Move mouse while holding
3. **Commit**: Release mouse button to commit the move

### Multi-Frame Drag

- If multiple frames are selected, dragging one moves all selected frames
- Selection is maintained during drag
- All frames move by the same delta

### Drag Behavior

- Drag threshold: 5 pixels (prevents accidental drags)
- Drag preview: Visual feedback during drag (UI implementation pending)
- Commit: Only commits when mouse is released
- Cancel: Press Escape to cancel drag

## Implementation

### DragController

**Location:** `src/engines/DragController.ts`

**Responsibilities:**
- Detects drag intent (threshold-based)
- Tracks drag delta in screen space
- Converts to canvas space
- Emits move commands on commit
- Supports multi-frame drag

**Key Methods:**
- `handlePointerEvent(event)`: Processes pointer events for drag lifecycle
- `findFrameAtPoint(x, y)`: Finds frame at screen coordinates
- `startDrag(x, y, frameId)`: Initiates drag operation
- `updateDrag(x, y)`: Updates drag position (transient state only)
- `commitDrag(x, y)`: Commits drag and emits command

### Drag Lifecycle

1. **Pointer Down**
   - Detects click on frame
   - Checks if frame is in selection
   - Initializes drag state

2. **Pointer Move**
   - Tracks drag delta
   - Updates transient state (no commands yet)
   - Visual preview (handled by React)

3. **Pointer Up**
   - Calculates final delta
   - Converts screen delta to canvas delta
   - Emits `MoveFrameCommand`
   - Cleans up drag state

### Coordinate Conversion

```typescript
// Screen to canvas conversion
const canvasDeltaX = screenDeltaX / scale;
const canvasDeltaY = screenDeltaY / scale;
```

Drag deltas are converted from screen space to canvas space using the current canvas scale.

### Multi-Frame Support

When dragging:
- If clicked frame is in selection → move all selected frames
- If clicked frame is not selected → move only that frame

Selection is managed by `useInteractionStore`.

### State Management

**Transient State** (during drag):
- `isDragging`: Boolean flag
- `dragStartX`, `dragStartY`: Initial pointer position
- `draggedFrameIds`: Array of frame IDs being dragged

**Persistent State** (after commit):
- Frame positions updated via `MoveFrameCommand`
- Stored in document store

## Data Flow

```
Pointer Down → Detect Frame → Start Drag
Pointer Move → Update Transient State → Visual Preview
Pointer Up → Calculate Delta → MoveFrameCommand → Document Store → React Render
```

## Integration with Other Systems

### Selection System
- Drag respects current selection
- Multi-select enables multi-frame drag

### Canvas Engine
- Drag coordinates are converted using canvas transform
- Works correctly at any zoom level

### Command System
- Drag commits as `MoveFrameCommand`
- Supports undo/redo

## Best Practices

1. **Threshold**: Use drag threshold to prevent accidental drags
2. **Visual Feedback**: Provide clear visual feedback during drag
3. **Multi-Frame**: Support multi-frame drag for better UX
4. **Cancel**: Always allow canceling drag with Escape

## Future Enhancements

- Drag constraints (snap to grid, boundaries)
- Drag handles for resizing
- Drag preview with frame outlines
- Drag and drop between projects

