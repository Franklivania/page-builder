import { Icon } from "@iconify/react";
import { useDocumentStore } from "../../../stores/useDocumentStore";
import { useInteractionStore } from "../../../stores/useInteractionStore";
import type { ToolType } from "../../../lib/types/FrameControls";

const controlCenterItems = [
  {
    id: 'undo',
    label: "Undo CTRL/CMD + Z",
    icon: "material-symbols-light:undo",
    tool: null,
  },
  {
    id: 'redo',
    label: "Redo CTRL/CMD + Y",
    icon: "material-symbols-light:redo",
    tool: null,
  },
  {
    id: 'frame',
    label: "Frame F",
    icon: "mynaui:frame",
    tool: 'frame' as ToolType,
  },
  {
    id: 'text',
    label: "Text T",
    icon: "solar:text-linear",
    tool: 'text' as ToolType,
  },
  {
    id: 'image',
    label: "Image I",
    icon: "material-symbols-light:image-outline-rounded",
    tool: 'image' as ToolType,
  },
];

export default function ControlCenter() {
  const undo = useDocumentStore((state) => state.undo);
  const redo = useDocumentStore((state) => state.redo);
  const canUndo = useDocumentStore((state) => state.canUndo);
  const canRedo = useDocumentStore((state) => state.canRedo);
  const activeTool = useInteractionStore((state) => state.activeTool);
  const setActiveTool = useInteractionStore((state) => state.setActiveTool);

  const handleClick = (item: typeof controlCenterItems[0]) => {
    if (item.id === 'undo') {
      if (canUndo()) {
        undo();
      }
    } else if (item.id === 'redo') {
      if (canRedo()) {
        redo();
      }
    } else if (item.tool) {
      setActiveTool(item.tool);
    }
  };

  return (
    <div role="group" aria-label="Control Center Container" className="editor_control_center_container">
      <aside id="main_controls_container">
        {controlCenterItems.map((item) => {
          const isActive = item.tool === activeTool;
          const isDisabled = 
            (item.id === 'undo' && !canUndo()) ||
            (item.id === 'redo' && !canRedo());

          return (
            <button 
              type="button" 
              key={item.id}
              className={`control_center_button ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
              aria-label={item.label}
              onClick={() => handleClick(item)}
              disabled={isDisabled}
            >
              <Icon icon={item.icon} width={20} height={20} />
              <span className="control_center_tooltip">{item.label}</span>
            </button>
          );
        })}
      </aside>

      <div id="more_options_container">
        <button 
          type="button"
          className="control_center_button"
          aria-label="More options"
        >
          <Icon icon="ant-design:more-outlined" width={18} height={18} />
          <span className="control_center_tooltip">More</span>
        </button>
      </div>
    </div>
  );
}
