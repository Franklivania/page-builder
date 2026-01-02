import { useEffect, useRef, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CanvasEngine } from '@/engines/CanvasEngine';
import { useDocumentStore } from '@/stores/useDocumentStore';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { useUserStore } from '@/stores/useUserStore';
import { useProjectsStore } from '@/stores/useProjectsStore';
import { useUIStore } from '@/stores/useUIStore';
import { loadProject, saveProject } from '@/lib/services/project-storage-service';
import { RenameFrameCommand } from '@/commands/rename-frame-command';
import { UpdateFrameContentCommand } from '@/commands/update-frame-content-command';
import type { PointerEvent as InputPointerEvent, KeyboardEvent as InputKeyboardEvent, WheelEvent as InputWheelEvent } from '@/lib/types/Input';
import type { Frame } from '@/lib/types/Frame';

function debounce<T extends (...args: any[]) => void>(func: T, wait: number): T {
  let timeout: ReturnType<typeof setTimeout> | null = null;
  return ((...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T;
}

const TextContent = ({ frame, executeCommand }: { frame: Frame; executeCommand: (command: any) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(frame.content || '');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(frame.content || '');
  }, [frame.content]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleSave = () => {
    if (content !== frame.content) {
      const command = new UpdateFrameContentCommand(frame.id, content);
      executeCommand(command);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      setContent(frame.content || '');
      setIsEditing(false);
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.stopPropagation();
    }
  };

  if (isEditing) {
    return (
      <textarea
        ref={inputRef}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          padding: '4px',
          border: '2px solid #0078D7',
          borderRadius: '2px',
          fontSize: '12px',
          fontFamily: 'inherit',
          color: '#333',
          backgroundColor: '#ffffff',
          resize: 'none',
          outline: 'none',
          boxSizing: 'border-box',
          zIndex: 1000,
        }}
        maxLength={1000}
      />
    );
  }

  return (
    <div
      onDoubleClick={handleDoubleClick}
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        fontSize: '12px',
        color: frame.color || '#000000',
        pointerEvents: 'auto',
        cursor: 'text',
        maxWidth: '90%',
        maxHeight: '90%',
        overflow: 'hidden',
        textAlign: 'center',
        wordWrap: 'break-word',
      }}
    >
      {content || 'Double-click to edit'}
    </div>
  );
};

const FrameComponent = ({ 
  frame, 
  isSelected,
  onRename,
  executeCommand,
}: { 
  frame: Frame; 
  isSelected: boolean;
  onRename: (name: string) => void;
  executeCommand: (command: any) => void;
}) => {
  const defaultName = frame.name || (frame.type === 'text' ? `Text ${frame.id.slice(0, 8)}` : frame.type === 'image' ? `Image ${frame.id.slice(0, 8)}` : `Frame ${frame.id.slice(0, 8)}`);
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState(defaultName);

  useEffect(() => {
    const name = frame.name || (frame.type === 'text' ? `Text ${frame.id.slice(0, 8)}` : frame.type === 'image' ? `Image ${frame.id.slice(0, 8)}` : `Frame ${frame.id.slice(0, 8)}`);
    setRenameValue(name);
  }, [frame.name, frame.id, frame.type]);

  const handleDoubleClickInternal = () => {
    setIsRenaming(true);
    setRenameValue(defaultName);
  };

  const handleRename = (newName: string) => {
    if (newName.trim() && newName !== defaultName) {
      onRename(newName.trim());
    }
    setIsRenaming(false);
  };

  const handleCancel = () => {
    setRenameValue(defaultName);
    setIsRenaming(false);
  };
  const style = useMemo(() => ({
    position: 'absolute' as const,
    left: frame.x,
    top: frame.y,
    width: frame.width,
    height: frame.height,
    backgroundColor: frame.backgroundColor || '#ffffff',
    border: `${frame.borderWidth || 1}px solid ${frame.borderColor || '#cccccc'}`,
    borderRadius: `${frame.borderRadius || 0}px`,
    boxSizing: 'border-box' as const,
    outline: isSelected ? '2px solid blue' : 'none',
    cursor: 'pointer',
  }), [frame, isSelected]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleRename(renameValue);
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const displayName = frame.name || (frame.type === 'text' ? `Text ${frame.id.slice(0, 8)}` : frame.type === 'image' ? `Image ${frame.id.slice(0, 8)}` : `Frame ${frame.id.slice(0, 8)}`);

  return (
    <div style={style} onDoubleClick={handleDoubleClickInternal}>
      {isRenaming ? (
        <input
          type="text"
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onBlur={() => handleRename(renameValue)}
          onKeyDown={handleKeyDown}
          style={{
            position: 'absolute',
            top: -20,
            left: 0,
            fontSize: '12px',
            padding: '2px 4px',
            border: '1px solid #0078D7',
            borderRadius: '2px',
            minWidth: '60px',
            zIndex: 1000,
          }}
          autoFocus
        />
      ) : (
        <div
          onDoubleClick={(e) => {
            e.stopPropagation();
            handleDoubleClickInternal();
          }}
          style={{
            position: 'absolute',
            top: -20,
            left: 0,
            fontSize: '10px',
            color: '#333',
            whiteSpace: 'nowrap',
            pointerEvents: 'auto',
            cursor: 'text',
            padding: '2px 4px',
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            borderRadius: '2px',
          }}
        >
          {displayName}
        </div>
      )}
      {frame.type === 'text' && (
        <TextContent
          frame={frame}
          executeCommand={executeCommand}
        />
      )}
      {frame.type === 'image' && frame.imageUrl && (
        <img
          src={frame.imageUrl}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

export default function EditorShell() {
  const { id } = useParams<{ id: string }>();
  const canvasRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CanvasEngine | null>(null);
  const setDocument = useDocumentStore((state) => state.setDocument);
  const executeCommand = useDocumentStore((state) => state.executeCommand);
  const undo = useDocumentStore((state) => state.undo);
  const redo = useDocumentStore((state) => state.redo);
  const canUndo = useDocumentStore((state) => state.canUndo);
  const canRedo = useDocumentStore((state) => state.canRedo);
  const getFrames = useDocumentStore((state) => state.getFrames);
  const document = useDocumentStore((state) => state.document);
  const selectedFrameIds = useInteractionStore((state) => state.selectedFrameIds);
  const setIsDragging = useInteractionStore((state) => state.setIsDragging);
  const setSelectedFrameIds = useInteractionStore((state) => state.setSelectedFrameIds);
  const toggleSelectedFrameId = useInteractionStore((state) => state.toggleSelectedFrameId);
  const clearSelection = useInteractionStore((state) => state.clearSelection);
  const isPanning = useInteractionStore((state) => state.isPanning);
  const isTypingInTextContainer = useInteractionStore((state) => state.isTypingInTextContainer);
  const activeTool = useInteractionStore((state) => state.activeTool);
  const setActiveTool = useInteractionStore((state) => state.setActiveTool);
  const selectedFrameTemplate = useUIStore((state) => state.selectedFrameTemplate);
  const setSelectedFrameTemplate = useUIStore((state) => state.setSelectedFrameTemplate);
  const { initializeUser } = useUserStore();
  const { setCurrentProjectId } = useProjectsStore();
  const loadProjectUIState = useUIStore((state) => state.loadProjectUIState);
  const canvasState = useRef({ scale: 1.0, translationX: 0, translationY: 0 });
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedProjectIdRef = useRef<string | null>(null);

  useEffect(() => {
    initializeUser();
  }, [initializeUser]);

  useEffect(() => {
    if (id && id !== loadedProjectIdRef.current) {
      try {
        const project = loadProject(id);
        if (project) {
          setDocument(project.document);
          setCurrentProjectId(id);
          loadProjectUIState(id);
          loadedProjectIdRef.current = id;
        } else {
          console.error(`Project with id ${id} not found`);
        }
      } catch (error) {
        console.error('Failed to load project:', error);
      }
    }
    return () => {
      if (id) {
        setCurrentProjectId(null);
        loadProjectUIState(null);
        loadedProjectIdRef.current = null;
      }
    };
  }, [id, setCurrentProjectId, setDocument, loadProjectUIState]);

  const debouncedSave = useRef(
    debounce((projectId: string, doc: typeof document) => {
      try {
        const project = loadProject(projectId);
        if (project) {
          project.document = doc;
          project.metadata = {
            ...project.metadata,
            updatedAt: Date.now(),
          };
          saveProject(project);
        }
      } catch (error) {
        console.error('Failed to auto-save project:', error);
      }
    }, 500)
  );

  useEffect(() => {
    const engine = new CanvasEngine(
      (command) => {
        try {
          executeCommand(command);
        } catch (error) {
          console.error('Failed to execute command:', error);
        }
      },
      (state) => {
        canvasState.current = state;
      },
      () => selectedFrameIds,
      setIsDragging,
      setSelectedFrameIds,
      toggleSelectedFrameId,
      clearSelection,
      undo,
      redo,
      canUndo,
      canRedo,
      () => isTypingInTextContainer,
      () => activeTool,
      setActiveTool,
      () => selectedFrameTemplate,
      setSelectedFrameTemplate
    );

    engineRef.current = engine;

    const handlePointerEvent = (e: globalThis.PointerEvent) => {
      const event: InputPointerEvent = {
        type: e.type as 'pointerdown' | 'pointermove' | 'pointerup',
        x: e.clientX,
        y: e.clientY,
        button: e.button,
        buttons: e.buttons,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        target: e.target,
      };
      engine.handlePointerEvent(event);
    };

    const handleKeyboardEvent = (e: globalThis.KeyboardEvent) => {
      const event: InputKeyboardEvent = {
        type: e.type as 'keydown' | 'keyup',
        key: e.key,
        code: e.code,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        preventDefault: () => e.preventDefault(),
      };
      engine.handleKeyboardEvent(event);
    };

    const handleWheelEvent = (e: globalThis.WheelEvent) => {
      const event: InputWheelEvent = {
        type: 'wheel',
        deltaX: e.deltaX,
        deltaY: e.deltaY,
        deltaZ: e.deltaZ,
        deltaMode: e.deltaMode,
        x: e.clientX,
        y: e.clientY,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        shiftKey: e.shiftKey,
        altKey: e.altKey,
        preventDefault: () => e.preventDefault(),
      };
      engine.handleWheelEvent(event);
    };

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('pointerdown', handlePointerEvent);
      canvas.addEventListener('pointermove', handlePointerEvent);
      canvas.addEventListener('pointerup', handlePointerEvent);
      window.addEventListener('keydown', handleKeyboardEvent);
      window.addEventListener('keyup', handleKeyboardEvent);
      canvas.addEventListener('wheel', handleWheelEvent);

      return () => {
        canvas.removeEventListener('pointerdown', handlePointerEvent);
        canvas.removeEventListener('pointermove', handlePointerEvent);
        canvas.removeEventListener('pointerup', handlePointerEvent);
        window.removeEventListener('keydown', handleKeyboardEvent);
        window.removeEventListener('keyup', handleKeyboardEvent);
        canvas.removeEventListener('wheel', handleWheelEvent);
        engine.destroy();
      };
    }
  }, [executeCommand, setIsDragging, setSelectedFrameIds, toggleSelectedFrameId, clearSelection, undo, redo, canUndo, canRedo, isTypingInTextContainer, activeTool, setActiveTool, selectedFrameTemplate, setSelectedFrameTemplate]);

  useEffect(() => {
    if (engineRef.current) {
      const frames = getFrames();
      engineRef.current.updateFrames(frames);
    }
  }, [getFrames, document.frames]);

  useEffect(() => {
    if (id && document) {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      saveTimeoutRef.current = setTimeout(() => {
        debouncedSave.current(id, document);
      }, 500);
    }

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [id, document]);

  const frames = getFrames();
  const state = canvasState.current;

  return (
    <div
      ref={canvasRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        cursor: isPanning ? 'grabbing' : 'default',
        backgroundColor: '#E6E6E6',
      }}
    >
      <div
        style={{
          transform: `translate(${state.translationX}px, ${state.translationY}px) scale(${state.scale})`,
          transformOrigin: '0 0',
          position: 'absolute',
        }}
      >
        {frames.map((frame: Frame) => (
          <FrameComponent
            key={frame.id}
            frame={frame}
            isSelected={selectedFrameIds.includes(frame.id)}
            onRename={(newName: string) => {
              const command = new RenameFrameCommand(frame.id, newName);
              executeCommand(command);
            }}
            executeCommand={executeCommand}
          />
        ))}
      </div>
    </div>
  );
}

