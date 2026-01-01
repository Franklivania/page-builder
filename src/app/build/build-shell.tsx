import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { loadProject } from '@/lib/services/project-storage-service';
import { exportToStatic } from '@/lib/services/export-service';

export default function BuildShell() {
  const { projectId } = useParams<{ projectId: string }>();
  const [output, setOutput] = useState<{ html: string; css: string } | null>(null);

  useEffect(() => {
    if (projectId) {
      const project = loadProject(projectId);
      if (project) {
        const exported = exportToStatic(project.document);
        setOutput(exported);
        console.log('HTML:', exported.html);
        console.log('CSS:', exported.css);
      }
    }
  }, [projectId]);

  if (!output) {
    return <div>Loading...</div>;
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Build Output</h2>
      <div style={{ marginBottom: '20px' }}>
        <h3>HTML</h3>
        <pre style={{ background: '#f5f5f5', padding: '10px', overflow: 'auto' }}>
          {output.html}
        </pre>
      </div>
      <div>
        <h3>CSS</h3>
        <pre style={{ background: '#f5f5f5', padding: '10px', overflow: 'auto' }}>
          {output.css}
        </pre>
      </div>
    </div>
  );
}

