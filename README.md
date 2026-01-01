# Page Builder

A professional-grade visual page builder and editor system built with React 19, TypeScript

## Overview

This is an **editor-class system** designed for creating and managing page layouts through a visual interface. The architecture strictly separates interaction logic (engines), state management (Zustand), and rendering (React), ensuring maintainability and performance.

## Key Features

- **Visual Canvas Editor**: Drag-and-drop interface with pan/zoom capabilities
- **Frame Management**: Create, move, resize, and organize layout frames
- **Command-Based Undo/Redo**: All document mutations are reversible commands
- **Three-Mode System**: 
  - **Editor**: Full interactive editing with engines and state management
  - **Preview**: Read-only rendering of the document
  - **Build**: Static HTML/CSS export (no runtime dependencies)
- **Project Workspace**: Multi-project support with persistent storage
- **Responsive Design**: Built-in responsive breakpoints and mobile-first approach

## Tech Stack

- **Framework**: React 19
- **Language**: TypeScript (strict mode)
- **State Management**: Zustand
- **Routing**: React Router DOM v7
- **Styling**: Sass (SCSS)
- **Build Tool**: Vite
- **Package Manager**: Bun

## Architecture

The system follows a strict layered architecture:

```
Input → Engines (OOP) → Commands → Stores (Zustand) → React (Render)
```

### Core Principles

1. **React is a Renderer**: React only renders state, never calculates or mutates
2. **Engines Handle Process**: OOP classes manage interaction lifecycles
3. **Commands are Atomic**: All mutations are reversible commands
4. **Stores Hold State**: Zustand stores are the single source of truth
5. **Data is Plain Objects**: No classes for data, only for processes


## Getting Started

### Prerequisites

- **Bun** (required package manager)
- Node.js 18+ (if not using Bun directly)

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
bun install

# Start development server
bun run dev
```

### Available Scripts

- `bun run dev` - Start development server with HMR
- `bun run build` - Build for production
- `bun run preview` - Preview production build
- `bun run lint` - Run ESLint

## Usage

### Editor Mode

The editor provides:
- Canvas pan/zoom (middle mouse or trackpad)
- Frame creation, selection, and manipulation
- Drag-and-drop positioning
- Keyboard shortcuts
- Undo/redo support

### Preview Mode

Preview mode renders the document exactly as it appears, but without any editing capabilities or editor UI.

### Build Mode

Build mode generates static HTML and CSS that can be exported and deployed without any runtime JavaScript dependencies.

## Development Guidelines

### Naming Conventions

- **Folders & Files**: kebab-case
- **React Components**: kebab-case.tsx
- **Hooks**: usePascalCase.ts
- **Zustand Stores**: usePascalCaseStore.ts
- **Classes (OOP)**: PascalCase.ts
- **Types**: PascalCase.ts

### Code Organization Rules

- **OOP Only in Engines**: Classes are used exclusively for long-lived processes (engines, controllers)
- **Plain Objects for Data**: Application data structures are plain objects, never classes
- **CSS Layout**: Native CSS Grid/Flexbox only; JavaScript never calculates layout
- **No Cross-Leakage**: Editor, Preview, and Build modes are strictly isolated

### State Management

- **Document Store**: Document schema, nodes, frames, undo/redo
- **Interaction Store**: Selection, hover, active tool/mode, drag flags
- **UI Store**: Panels, modals, inspector state, toolbar state

**Never store in Zustand:**
- Pointer positions
- Drag deltas
- Animation data

### Styling

- Global SCSS by default
- SCSS modules only for isolated UI atoms
- CSS variables for runtime values
- Sass variables for compile-time tokens
- Media queries via mixins only

## Documentation

Comprehensive documentation is available in the `docs/` directory:

- [Architecture Overview](./docs/architecture.md)
- [Canvas Engine & Pan/Zoom](./docs/canvas-pan-zoom.md)
- [Frame Management](./docs/frame-management.md)
- [Drag & Drop](./docs/drag-drop.md)
- [Selection System](./docs/selection.md)
- [Keyboard Shortcuts](./docs/keyboard-shortcuts.md)
- [Undo/Redo System](./docs/undo-redo.md)
- [Project Storage](./docs/project-storage.md)
- [Export & Build](./docs/export-build.md)

## Performance

- No state updates on pointer move
- Drag previews use CSS transforms only
- Layout via native CSS (no JS calculations)
- One commit per action
- React renders only on commit

## Final Invariant

**If exported HTML renders correctly with JavaScript disabled, the system architecture is correct.**

This ensures that the build output is truly static and the separation between editor logic and output is properly maintained.
