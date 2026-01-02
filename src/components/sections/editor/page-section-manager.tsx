import { Icon } from "@iconify/react";
import { useUIStore } from "../../../stores/useUIStore";

export default function PageSectionManager() {
  const isMinimised = useUIStore((state) => state.pageSectionManagerMinimized);
  const toggleMinimised = useUIStore((state) => state.togglePageSectionManagerMinimized);

  return (
    <div 
      role="group" 
      aria-label="Page Section Manager Container"
      className={isMinimised ? "minimized" : ""}
    >
      <header role="group" aria-label="Page Section Manager Header">
        <button type="button">
          <Icon icon="fluent:document-one-page-multiple-sparkle-16-regular" width={16} height={16} />
        </button>

        {isMinimised && <h4 className="minimised_page_title">Page title</h4>}

        <button type="button" onClick={toggleMinimised}>
          <Icon icon={isMinimised ? "solar:maximize-square-linear" : "solar:minimize-square-linear"} width={16} height={16} />
        </button>
      </header>
    </div>
  )
}
