# Frame Management

## Overview

Frames are the core building blocks of the page builder. Each frame represents a rectangular area on the canvas with position, size, and styling properties.

## Usage

### Creating Frames

Frames can be created in two ways:

1. **From Templates** (recommended for device-specific frames)
   - Use frame templates for standard device sizes
   - Templates preserve device type and template name metadata

2. **Custom Frames**
   - Create frames with arbitrary dimensions
   - Specify position (x, y) and size (width, height)

### Frame Properties

Each frame has the following properties:

- `id`: Unique identifier (auto-generated)
- `x`, `y`: Position on canvas
- `width`, `height`: Dimensions
- `backgroundColor`: Background color (optional)
- `borderColor`: Border color (optional)
- `borderWidth`: Border width in pixels (optional)
- `borderRadius`: Border radius in pixels (optional)
- `deviceType`: Device type if created from template ('desktop' | 'tablet' | 'phone')
- `templateName`: Template name if created from template

### Moving Frames

- **Drag**: Click and drag a frame to move it
- **Arrow Keys**: Use arrow keys to nudge selected frames
- **Alt + Arrow Keys**: Move frames 3x the normal distance

### Resizing Frames

- Resize commands are available (UI implementation pending)
- Frames maintain aspect ratio constraints (if configured)

## Implementation

### Frame Type

**Location:** `src/lib/types/Frame.ts`

```typescript
export interface Frame {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  deviceType?: DeviceType;
  templateName?: string;
}
```

### Create Frame Command

**Location:** `src/commands/create-frame-command.ts`

**Class:** `CreateFrameCommand`

**Usage:**
```typescript
// Create from template
const template = getTemplate('desktop', 'macbook');
const command = new CreateFrameCommand({
  x: 100,
  y: 100,
  template: template
});

// Create custom frame
const command = new CreateFrameCommand({
  x: 100,
  y: 100,
  width: 400,
  height: 300
});

// Execute command
useDocumentStore.getState().executeCommand(command);
```

**Implementation Details:**
- Generates unique ID for frame
- Supports both template-based and custom creation
- Returns inverse command (DeleteFrameCommand) for undo
- Updates document state via Zustand store

### Move Frame Command

**Location:** `src/commands/move-frame-command.ts`

**Class:** `MoveFrameCommand`

**Usage:**
```typescript
// Move single frame
const command = new MoveFrameCommand(['frame-id'], 50, 30);

// Move multiple frames
const command = new MoveFrameCommand(['id1', 'id2'], 50, 30);

// Execute command
useDocumentStore.getState().executeCommand(command);
```

**Implementation Details:**
- Supports moving multiple frames simultaneously
- Delta values are in canvas coordinates
- Returns inverse command with negated deltas for undo

### Resize Frame Command

**Location:** `src/commands/resize-frame-command.ts`

**Class:** `ResizeFrameCommand`

**Usage:**
```typescript
const command = new ResizeFrameCommand('frame-id', 500, 400);
useDocumentStore.getState().executeCommand(command);
```

**Implementation Details:**
- Stores old dimensions for undo
- Updates frame width and height
- Returns inverse command with original dimensions

## Data Flow

```
User Action → Engine → Command → Document Store → React Render
```

## Storage

Frames are stored in the document:
- Document contains array of frames
- Frames are serialized to JSON for persistence
- Frame order determines rendering order (last = top)

## Best Practices

1. **Use Templates**: Prefer templates for device-specific frames to maintain consistency
2. **Batch Operations**: Use multi-frame commands when moving multiple frames
3. **Undo/Redo**: All frame operations support undo/redo
4. **Coordinate System**: All positions are in canvas space, not screen space

