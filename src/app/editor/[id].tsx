import PageSectionManager from "@/components/sections/editor/page-section-manager";
import EditorShell from "./editor-shell";
import EditorControls from "@/components/sections/editor/editor-controls";
import { Icon } from "@iconify/react";
import ControlCenter from "@/components/sections/editor/control-center";

export default function EditorDisplayPage() {
  return (
    <div role="region" aria-label="Editor Display" id="editor_display_editor_page">

      <EditorShell />

      <header role="group" aria-label="Editor Display Header">
        <button>
          <Icon icon="ion:chevron-down-outline" width={16} height={16} />
        </button>
      </header>

      <aside role="complementary" aria-label="Page Section Manager">
        <PageSectionManager />
      </aside>
      <aside role="complementary" aria-label="Editor Controls">
        <EditorControls />
      </aside>

      <ControlCenter />
    </div>
  )
}
