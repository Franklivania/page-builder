import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { CanvasEngine } from '@/engines/CanvasEngine';
import { useDocumentStore } from '@/stores/useDocumentStore';
import { useInteractionStore } from '@/stores/useInteractionStore';
import { loadProject } from '@/lib/services/project-storage-service';
import type { PointerEvent as InputPointerEvent, KeyboardEvent as InputKeyboardEvent, WheelEvent as InputWheelEvent } from '@/lib/types/Input';
import type { Frame } from '@/lib/types/Frame';

export default function EditorShell() {
  const { projectId } = useParams<{ projectId: string }>();
  const canvasRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<CanvasEngine | null>(null);
  const documentStore = useDocumentStore();
  const interactionStore = useInteractionStore();
  const canvasState = useRef({ scale: 1.0, translationX: 0, translationY: 0 });

  useEffect(() => {
    if (projectId) {
      const project = loadProject(projectId);
      if (project) {
        documentStore.setDocument(project.document);
      }
    }
  }, [projectId, documentStore]);

  useEffect(() => {
    const engine = new CanvasEngine(
      (command) => {
        documentStore.executeCommand(command);
      },
      (state) => {
        canvasState.current = state;
      }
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
  }, [documentStore]);

  useEffect(() => {
    if (engineRef.current) {
      const frames = documentStore.getFrames();
      engineRef.current.updateFrames(frames);
    }
  }, [documentStore.document.frames]);

  const frames = documentStore.getFrames();
  const selectedIds = interactionStore.selectedFrameIds;
  const state = canvasState.current;

  return (
    <div
      ref={canvasRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        cursor: interactionStore.isPanning ? 'grabbing' : 'default',
      }}
    >
      <div
        style={{
          transform: `translate(${state.translationX}px, ${state.translationY}px) scale(${state.scale})`,
          transformOrigin: '0 0',
          position: 'absolute',
        }}
      >
        {frames.map((frame: Frame) => {
          const isSelected = selectedIds.includes(frame.id);
          return (
            <div
              key={frame.id}
              style={{
                position: 'absolute',
                left: frame.x,
                top: frame.y,
                width: frame.width,
                height: frame.height,
                backgroundColor: frame.backgroundColor || '#ffffff',
                border: `${frame.borderWidth || 1}px solid ${frame.borderColor || '#cccccc'}`,
                borderRadius: `${frame.borderRadius || 0}px`,
                boxSizing: 'border-box',
                outline: isSelected ? '2px solid blue' : 'none',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

