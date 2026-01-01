# Undo/Redo System

## Overview

The undo/redo system provides full history management for all document mutations. Every change is reversible through commands.

## Usage

### Undo

- **Cmd/Ctrl + Z**: Undo last action
- Can undo multiple times (limited by history)

### Redo

- **Cmd/Ctrl + Shift + Z**: Redo last undone action
- Only available after undo operations

### Undo/Redo Behavior

- **New Command**: Executing a new command clears redo stack
- **Undo Stack**: Grows with each command execution
- **Redo Stack**: Grows with each undo operation
- **Limits**: No hard limit (can be configured)

## Implementation

### Command Pattern

All document mutations are commands that implement the `Command` interface:

```typescript
interface Command {
  execute(): Command;  // Returns inverse command
  inverse(): Command;  // Returns command to undo this
}
```

### Document Store

**Location:** `src/stores/useDocumentStore.ts`

**State:**
```typescript
document: Document;        // Current document state
undoStack: Command[];      // Stack of inverse commands
redoStack: Command[];      // Stack of commands to redo
```

**Methods:**
- `executeCommand(command)`: Execute command and push to undo stack
- `undo()`: Undo last command
- `redo()`: Redo last undone command
- `canUndo()`: Check if undo is available
- `canRedo()`: Check if redo is available

### Command Execution Flow

1. **Execute Command:**
   ```typescript
   const inverseCommand = command.execute();
   undoStack.push(inverseCommand);
   redoStack = [];  // Clear redo stack
   ```

2. **Undo:**
   ```typescript
   const lastCommand = undoStack.pop();
   const inverseCommand = lastCommand.execute();
   redoStack.push(inverseCommand);
   ```

3. **Redo:**
   ```typescript
   const lastCommand = redoStack.pop();
   const inverseCommand = lastCommand.execute();
   undoStack.push(inverseCommand);
   ```

### Command Examples

**CreateFrameCommand:**
- Execute: Adds frame to document
- Inverse: Returns DeleteFrameCommand

**MoveFrameCommand:**
- Execute: Moves frames by delta
- Inverse: Returns MoveFrameCommand with negated delta

**ResizeFrameCommand:**
- Execute: Resizes frame to new dimensions
- Inverse: Returns ResizeFrameCommand with original dimensions

### Command Invariants

1. **Idempotency**: Commands can be executed multiple times safely
2. **Reversibility**: Every command has a perfect inverse
3. **Atomicity**: Commands are atomic (all or nothing)
4. **Ordering**: Commands maintain execution order

## Data Flow

```
User Action → Command → execute() → Document Update
                                    ↓
                              Inverse Command → Undo Stack
```

## Integration

### With Engines
- Engines emit commands, never mutate stores directly
- Commands are executed through document store
- Engines don't know about undo/redo

### With UI
- UI can check `canUndo()` / `canRedo()` for button states
- Undo/redo buttons call store methods directly
- No commands needed for undo/redo operations

### With Persistence
- Undo/redo stacks are NOT persisted
- Only final document state is saved
- History is session-only

## Best Practices

1. **Always Return Inverse**: Every command must return its inverse
2. **Store Original State**: Commands should store state needed for undo
3. **Atomic Operations**: Commands should be atomic
4. **Clear Redo on New Command**: Always clear redo stack on new command

## Limitations

- **Session Only**: History is lost on page reload
- **No Limit**: No maximum history size (can grow large)
- **Memory**: Large history can consume memory
- **Performance**: Very long history may slow operations

## Future Enhancements

- History size limits
- History persistence
- History branching
- Command grouping (macro commands)
- History visualization

