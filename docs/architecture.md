# Architecture Overview

## System Architecture

The page builder follows a strict layered architecture with clear separation of concerns.

```
Input → Engines (OOP) → Commands → Stores (Zustand) → React (Render)
```

## Core Principles

1. **React is a Renderer**: React only renders state, never calculates or mutates
2. **Engines Handle Process**: OOP classes manage interaction lifecycles
3. **Commands are Atomic**: All mutations are reversible commands
4. **Stores Hold State**: Zustand stores are the single source of truth
5. **Data is Plain Objects**: No classes for data, only for processes

## Layer Responsibilities

### Input Layer
- Browser events (pointer, keyboard, wheel)
- Converted to internal event types
- Routed to appropriate engines

### Engine Layer (OOP)
**Location:** `src/engines/`

**Classes:**
- `CanvasEngine`: Main coordinator
- `PanZoomController`: Pan/zoom interactions
- `DragController`: Drag lifecycle
- `SelectionController`: Selection logic
- `KeyboardController`: Keyboard shortcuts

**Responsibilities:**
- Process coordination
- Input interpretation
- Transient state management
- Command emission

**Does NOT:**
- Store persistent data
- Import React or Zustand directly
- Mutate stores directly
- Calculate layout

### Command Layer
**Location:** `src/commands/`

**Classes:**
- `CreateFrameCommand`
- `MoveFrameCommand`
- `ResizeFrameCommand`

**Responsibilities:**
- Atomic document mutations
- Inverse command generation
- Undo/redo support

**Pattern:**
```typescript
interface Command {
  execute(): Command;  // Returns inverse
  inverse(): Command;  // Returns undo command
}
```

### Store Layer (Zustand)
**Location:** `src/stores/`

**Stores:**
- `useDocumentStore`: Document state, undo/redo
- `useInteractionStore`: Selection, hover, drag state
- `useUIStore`: UI state (panels, modals)

**Responsibilities:**
- Authoritative state
- Command execution
- Undo/redo management

**Does NOT:**
- Calculate layout
- Store pointer positions
- Mutate during render

### React Layer
**Location:** `src/app/`

**Components:**
- `editor-shell.tsx`: Editor with engines
- `preview-shell.tsx`: Read-only preview
- `build-shell.tsx`: Static export view

**Responsibilities:**
- Render state from stores
- Bind input events to engines
- Apply transforms for rendering

**Does NOT:**
- Calculate layout
- Perform business logic
- Mutate state directly

## Data Flow Examples

### Creating a Frame

```
User Click → CanvasEngine → SelectionController → CreateFrameCommand 
→ useDocumentStore.executeCommand() → Document Updated → React Re-renders
```

### Panning Canvas

```
Middle Mouse Down → CanvasEngine → PanZoomController.startPan()
Mouse Move → PanZoomController.updatePan() → CanvasEngine.updateTransform()
→ State Change Callback → React Re-renders with New Transform
```

### Dragging Frame

```
Pointer Down → CanvasEngine → DragController.startDrag()
Pointer Move → DragController.updateDrag() (transient state)
Pointer Up → DragController.commitDrag() → MoveFrameCommand
→ useDocumentStore.executeCommand() → Document Updated → React Re-renders
```

## Separation of Concerns

### Editor Mode
- Full engines enabled
- Zustand stores active
- All interactions allowed
- Command system active

### Preview Mode
- No engines
- Read-only rendering
- No interactions
- Same document rendering

### Build Mode
- No React rendering
- Static HTML/CSS export
- No runtime dependencies
- Pure output generation

## Type System

### Types (Plain Objects)
**Location:** `src/lib/types/`

- `Frame`: Frame data structure
- `Document`: Document structure
- `Project`: Project structure
- `Command`: Command interface
- `CanvasState`: Canvas state
- `Input`: Input event types

### Utilities (Pure Functions)
**Location:** `src/lib/utils/`

- `id.ts`: ID generation
- `rect.ts`: Rectangle math
- `grid-math.ts`: Grid/snapping
- `pan-zoom.ts`: Pan/zoom math

### Services
**Location:** `src/lib/services/`

- `project-storage-service.ts`: localStorage persistence
- `export-service.ts`: HTML/CSS export
- `frame-template-service.ts`: Template management

## State Management

### Document State
- Frames array
- Undo/redo stacks
- Metadata

### Interaction State
- Selected frame IDs
- Hovered frame ID
- Drag state flags
- Active tool

### UI State
- Panel visibility
- Modal state
- Inspector visibility

### Canvas State (Runtime Only)
- Scale
- Translation
- Bounds

## Best Practices

1. **Never Mutate During Render**: All mutations via commands
2. **Engines Don't Import React**: Keep engines pure
3. **Commands are Atomic**: One command = one operation
4. **Stores are Authoritative**: Single source of truth
5. **React Renders State**: No calculations in React

## Testing Strategy

- **Utilities**: Pure functions, easily testable
- **Engines**: Test with mock callbacks
- **Stores**: Test independently
- **Commands**: Test atomicity and inverses

## Future Considerations

- Plugin system
- Custom engines
- Command batching
- State persistence
- Collaborative editing

