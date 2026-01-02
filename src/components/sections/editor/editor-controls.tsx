import { useEffect } from "react";
import { useUIStore } from "../../../stores/useUIStore";
import { useInteractionStore } from "../../../stores/useInteractionStore";
import FrameSpecifications from "./frame-specifications";
import FrameControls from "./frame-controls";
import type { FrameTemplate } from "../../../lib/types/FrameTemplate";

export default function EditorControls() {
  const pageSectionManagerMinimized = useUIStore((state) => state.pageSectionManagerMinimized);
  const editorControlsAutoExpanded = useUIStore((state) => state.editorControlsAutoExpanded);
  const setEditorControlsAutoExpanded = useUIStore((state) => state.setEditorControlsAutoExpanded);
  const setSelectedFrameTemplate = useUIStore((state) => state.setSelectedFrameTemplate);
  const selectedFrameIds = useInteractionStore((state) => state.selectedFrameIds);
  const activeTool = useInteractionStore((state) => state.activeTool);

  const isMinimised = editorControlsAutoExpanded ? false : pageSectionManagerMinimized;

  useEffect(() => {
    if (selectedFrameIds.length > 0) {
      setEditorControlsAutoExpanded(true);
    } else {
      setEditorControlsAutoExpanded(false);
    }
  }, [selectedFrameIds.length, setEditorControlsAutoExpanded]);

  const handleTemplateSelect = (template: FrameTemplate | null) => {
    setSelectedFrameTemplate(template);
  };

  return (
    <div 
      role="group" 
      aria-label="Editor Controls Container" 
      id="editor_controls_container"
      className={isMinimised ? "minimized" : ""}
    >
      <header role="group" aria-label="Editor Controls Toolbar Section" id="editor_controls_toolbar_section">
        <button type="button" className="active">
          Builder
        </button>
        <button type="button">
          Preview
        </button>
      </header>

      {!isMinimised && (
        <section role="group" aria-label="Editor Controls Main Controls Section" id="editor_controls_main_controls_section">
          {activeTool === 'frame' && (
            <FrameSpecifications onSelect={handleTemplateSelect} />
          )}
          {selectedFrameIds.length > 0 && activeTool !== 'frame' && (
            <FrameControls />
          )}
        </section>
      )}
    </div>
  )
}
