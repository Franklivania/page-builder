# Selection System

## Overview

The selection system manages which frames are currently selected. It supports single and multi-selection with keyboard modifiers.

## Usage

### Selecting Frames

**Single Selection:**
- Click on a frame to select it
- Clicking another frame replaces the selection

**Multi-Selection:**
- Cmd/Ctrl + Click: Toggle frame in selection
- Click on canvas: Clear selection

**Selection Indicators:**
- Selected frames show a blue outline (UI implementation)
- Selection is maintained during operations

### Selection Operations

Selected frames can be:
- Moved together (drag or arrow keys)
- Resized together (future feature)
- Deleted together (future feature)
- Copied together (future feature)

## Implementation

### SelectionController

**Location:** `src/engines/SelectionController.ts`

**Responsibilities:**
- Handles frame selection logic
- Manages click interactions
- Supports toggle selection with modifiers
- Clears selection on canvas click

**Key Methods:**
- `handlePointerEvent(event)`: Processes pointer events for selection
- `findFrameAtPoint(x, y)`: Finds frame at canvas coordinates
- `setGetState(getState)`: Sets canvas state getter for coordinate conversion

### Selection Store

**Location:** `src/stores/useInteractionStore.ts`

**State:**
```typescript
selectedFrameIds: string[]  // Array of selected frame IDs
```

**Methods:**
- `setSelectedFrameIds(ids)`: Set selection to specific frames
- `addSelectedFrameId(id)`: Add frame to selection
- `removeSelectedFrameId(id)`: Remove frame from selection
- `toggleSelectedFrameId(id)`: Toggle frame in selection
- `clearSelection()`: Clear all selections

### Selection Logic

**Click on Frame:**
```typescript
if (Cmd/Ctrl pressed) {
  toggleSelectedFrameId(frame.id);
} else {
  setSelectedFrameIds([frame.id]);
}
```

**Click on Canvas:**
```typescript
clearSelection();
```

### Coordinate Conversion

Selection uses canvas coordinates, not screen coordinates:
- Screen coordinates converted to canvas using `screenToCanvas()`
- Frame hit testing uses canvas coordinates
- Works correctly at any zoom level

### Frame Hit Testing

**Algorithm:**
1. Convert screen point to canvas point
2. Iterate frames in reverse order (top to bottom)
3. Check if point is within frame bounds
4. Return first matching frame

**Location:** `src/lib/utils/rect.ts`

```typescript
function rectContainsPoint(rect: Rect, x: number, y: number): boolean {
  return x >= rect.x && x <= rect.x + rect.width && 
         y >= rect.y && y <= rect.y + rect.height;
}
```

## Data Flow

```
Click → SelectionController → Find Frame → Update Selection Store → React Render
```

## Integration with Other Systems

### Drag System
- Drag respects current selection
- Multi-selection enables multi-frame drag

### Keyboard Shortcuts
- Arrow keys move selected frames
- Escape clears selection

### Command System
- Commands operate on selected frames
- Selection persists across undo/redo

## Best Practices

1. **Visual Feedback**: Always show clear selection indicators
2. **Multi-Select**: Support Cmd/Ctrl for multi-selection
3. **Clear on Canvas**: Clear selection when clicking empty canvas
4. **Persist Selection**: Maintain selection during operations when appropriate

## Future Enhancements

- Box selection (drag to select multiple frames)
- Select all (Cmd/Ctrl + A)
- Invert selection
- Selection groups
- Selection history

