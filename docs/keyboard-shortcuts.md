# Keyboard Shortcuts

## Overview

The keyboard system provides shortcuts for common operations. All shortcuts are handled by the KeyboardController engine.

## Available Shortcuts

### Undo/Redo

- **Cmd/Ctrl + Z**: Undo last action
- **Cmd/Ctrl + Shift + Z**: Redo last undone action

### Frame Movement

- **Arrow Keys**: Nudge selected frames by 10px (scaled by zoom)
  - `←` Left: Move left
  - `→` Right: Move right
  - `↑` Up: Move up
  - `↓` Down: Move down

- **Alt + Arrow Keys**: Nudge selected frames by 30px (3x distance, scaled by zoom)
  - `Alt + ←`: Move left 3x
  - `Alt + →`: Move right 3x
  - `Alt + ↑`: Move up 3x
  - `Alt + ↓`: Move down 3x

### Canvas Navigation

- **Space + Drag**: Pan canvas (handled by PanZoomController)
- **Escape**: Cancel drag or clear selection

### Zoom

- **Cmd/Ctrl + Plus (+)**: Zoom in
- **Cmd/Ctrl + Minus (-)**: Zoom out
- **Cmd/Ctrl + 0**: Reset zoom to 100%
- **Cmd/Ctrl + Scroll**: Zoom in/out (centered on pointer)

## Implementation

### KeyboardController

**Location:** `src/engines/KeyboardController.ts`

**Responsibilities:**
- Maps keyboard shortcuts to commands/actions
- Handles undo/redo directly
- Delegates zoom shortcuts to PanZoomController
- Processes arrow key nudging

**Key Methods:**
- `handleKeyboardEvent(event)`: Processes keyboard events
- `handleUndo()`: Executes undo operation
- `handleRedo()`: Executes redo operation
- `handleEscape()`: Cancels drag/clears selection
- `handleArrowKey(key, altKey)`: Processes arrow key nudging

### Event Flow

```
Keyboard Event → KeyboardController → Command/Store Update → React Render
```

### Nudge Implementation

**Normal Nudge:**
```typescript
const NUDGE_DISTANCE = 10;
const deltaX = NUDGE_DISTANCE / scale;  // Convert to canvas space
```

**Alt Nudge (3x):**
```typescript
const multiplier = altKey ? 3 : 1;
const deltaX = (NUDGE_DISTANCE * multiplier) / scale;
```

### Coordinate System

All movement is in canvas space:
- Screen pixels converted to canvas pixels using scale
- Movement respects current zoom level
- Consistent behavior at any zoom level

### Shortcut Registration

Shortcuts are automatically registered when:
- KeyboardController is instantiated
- Editor shell mounts
- Events are bound to window/canvas

No manual registration required.

## Integration

### With Undo/Redo
- Undo/redo shortcuts directly call store methods
- No commands needed (store manages history)

### With Frame Movement
- Arrow keys create `MoveFrameCommand`
- Commands support undo/redo
- Works with multi-selection

### With Canvas
- Zoom shortcuts delegate to PanZoomController
- Pan shortcuts handled by PanZoomController
- Escape handled by KeyboardController

## Best Practices

1. **Consistent Modifiers**: Use Cmd on Mac, Ctrl on Windows/Linux
2. **Prevent Default**: Always prevent default for handled shortcuts
3. **Visual Feedback**: Provide feedback for keyboard actions
4. **Accessibility**: Ensure shortcuts don't conflict with screen readers

## Future Enhancements

- Customizable shortcuts
- Shortcut conflict detection
- Shortcut help overlay
- Context-sensitive shortcuts
- Command palette (Cmd/Ctrl + K)

