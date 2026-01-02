import ProjectCard from "@/components/atoms/project-card";
import { Icon } from "@iconify/react";

export default function EditorPage() {
  return (
    <div role="region" aria-label="Editor">
      <header>
        <h2>Editor</h2>
        <aside>
          <button type="button">
            <Icon icon="iconamoon:trash-light" width={16} height={16} />
          </button>
        </aside>
      </header>

      <nav>
        <div role="group" aria-label="User container" className="user_container">
          <div className="avatar_container">
            <img
              src='/images/avatar.svg'
              alt="Logo"
              width={32}
              height={32}
            />
          </div>

          <div className="user_info">
            <p>John Doe</p>
            <small>john.doe@example.com</small>
          </div>

          <button type="button">
            <Icon icon="ion:chevron-down-outline" width={16} height={16} />
          </button>
        </div>

      </nav>

      <main aria-label="Projects Display Container" className="projects_display_container">
        <span role="search" aria-label="Search" className="search_container">
          <input type="text" name="" id="" placeholder="Search for a project" />
          <button>
            <Icon icon="ion:search-outline" width={18} height={18} />
          </button>
        </span>

        <div role="group" aria-label="Projects container header" className="projects_container_header">
          <h3>Recents</h3>
          <aside>
            <button type="button">
              <Icon icon="ion:add-outline" width={16} height={16} />
              New Project
            </button>
          </aside>
        </div>

        <div role="group" aria-label="Projects container" className="projects_container">
          <ProjectCard title="Project 1" description="Description 1" preview={<img src="/images/project-1.jpg" alt="Project 1" />} id="1"   />
        </div>
      </main>
    </div>
  );
}
