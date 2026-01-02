import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProjectCard from "@/components/atoms/project-card";
import { Icon } from "@iconify/react";
import { useUserStore } from "@/stores/useUserStore";
import { useProjectsStore } from "@/stores/useProjectsStore";

export default function EditorPage() {
  const navigate = useNavigate();
  const { initializeUser } = useUserStore();
  const { projects, loadProjects, createNewProject, deleteProject } = useProjectsStore();

  useEffect(() => {
    initializeUser();
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNewProject = () => {
    try {
      const project = createNewProject();
      navigate(`/editor/${project.id}`);
    } catch (error) {
      console.error('Failed to create new project:', error);
    }
  };

  const handleProjectDelete = () => {
    try {
      loadProjects();
    } catch (error) {
      console.error('Failed to reload projects:', error);
    }
  };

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
            <button type="button" onClick={handleNewProject} className="new_project_button">
              <Icon icon="ion:add-outline" width={16} height={16} />
              New Project
            </button>
          </aside>
        </div>

        <div role="group" aria-label="Projects container" className="projects_container">
          {projects.length === 0 ? (
            <p>No projects yet. Create your first project!</p>
          ) : (
            projects.map((project) => (
              <ProjectCard
                key={project.id}
                id={project.id}
                title={project.name}
                description={project.metadata?.createdAt ? new Date(project.metadata.createdAt).toLocaleDateString() : undefined}
                onDelete={() => {
                  try {
                    deleteProject(project.id);
                    handleProjectDelete();
                  } catch (error) {
                    console.error('Failed to delete project:', error);
                  }
                }}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
