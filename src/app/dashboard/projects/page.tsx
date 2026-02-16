"use client";

import { ProjectCard } from "@/components/projects/project-card";
import { useProjects, ProjectProvider } from "@/hooks/use-project-store";
import { AddProjectButton } from "@/components/projects/add-project-button";

function ProjectsGrid() {
  const { projects, projectOrder } = useProjects();

  if (projectOrder.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 p-12 text-center h-full">
        <h3 className="text-xl font-bold tracking-tight text-foreground">
          You have no projects
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Get started by creating a new project.
        </p>
        <AddProjectButton />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {projectOrder.map((id) => (
        projects[id] && <ProjectCard key={id} project={projects[id]} />
      ))}
    </div>
  );
}


export default function ProjectsPage() {
  return (
    <ProjectProvider>
      <main className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Projects</h1>
            <div className="hidden md:block">
              <AddProjectButton />
            </div>
        </div>
        <ProjectsGrid />
         <div className="md:hidden fixed bottom-4 right-4">
            <AddProjectButton />
        </div>
      </main>
    </ProjectProvider>
  );
}
