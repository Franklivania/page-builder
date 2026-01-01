import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { loadProject } from '@/lib/services/project-storage-service';
import type { Document } from '@/lib/types/Document';
import type { Frame } from '@/lib/types/Frame';

export default function PreviewShell() {
  const { projectId } = useParams<{ projectId: string }>();
  const [document, setDocument] = useState<Document | null>(null);

  useEffect(() => {
    if (projectId) {
      const project = loadProject(projectId);
      if (project) {
        setDocument(project.document);
      }
    }
  }, [projectId]);

  if (!document) {
    return <div>Loading...</div>;
  }

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100vh',
        overflow: 'auto',
      }}
    >
      {document.frames.map((frame: Frame) => (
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
          }}
        />
      ))}
    </div>
  );
}

