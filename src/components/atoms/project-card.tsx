import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteProject } from '@/lib/services/project-storage-service';

interface ProjectCardProps {
  id: string;
  title: string;
  description?: string;
  preview?: React.ReactNode;
  onDelete?: () => void;
}

export default function ProjectCard({ id, title, description, preview, onDelete }: ProjectCardProps) {
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node) &&
          containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setContextMenuVisible(false);
      }
    };

    if (contextMenuVisible) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [contextMenuVisible]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenuPosition({ x: e.clientX, y: e.clientY });
    setContextMenuVisible(true);
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/editor/${id}`;
    navigator.clipboard.writeText(link);
    setContextMenuVisible(false);
  };

  const handleOpenNewTab = () => {
    window.open(`/editor/${id}`, '_blank');
    setContextMenuVisible(false);
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this project?')) {
      deleteProject(id);
      onDelete?.();
    }
    setContextMenuVisible(false);
  };

  const handleCardClick = () => {
    navigate(`/editor/${id}`);
  };

  return (
    <>
      <div
        ref={containerRef}
        className="project_card_container"
        onContextMenu={handleContextMenu}
        onClick={handleCardClick}
      >
        <div className="project_card_preview">
          {preview}
        </div>
        <div className="project_card_bottom">
          <h4 className="project_card_title">{title}</h4>
          {description && <p className="project_card_description">{description}</p>}
        </div>
      </div>

      {contextMenuVisible && (
        <div
          ref={menuRef}
          className="project_card_context_menu"
          style={{
            position: 'fixed',
            left: `${contextMenuPosition.x}px`,
            top: `${contextMenuPosition.y}px`,
          }}
        >
          <button className="context_menu_item" onClick={handleCopyLink}>
            Copy project link
          </button>
          <button className="context_menu_item" onClick={handleOpenNewTab}>
            Open in new tab
          </button>
          <button className="context_menu_item context_menu_item_delete" onClick={handleDelete}>
            Delete
          </button>
        </div>
      )}
    </>
  );
}
