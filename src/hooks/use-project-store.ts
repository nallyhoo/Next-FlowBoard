"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Project } from '@/lib/types';
import React, { createContext, useContext } from 'react';

const initialProjects: Record<string, Project> = {
    'proj-1': {
        id: 'proj-1',
        name: 'Redesign Company Website',
        description: 'A complete overhaul of the public-facing website to improve user experience and refresh the brand.',
        deadline: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString(),
        status: 'On Track',
        progress: 45,
    },
    'proj-2': {
        id: 'proj-2',
        name: 'Develop Mobile App',
        description: 'Create a new cross-platform mobile application for iOS and Android for our core service.',
        deadline: new Date(new Date().setDate(new Date().getDate() + 90)).toISOString(),
        status: 'At Risk',
        progress: 20,
    },
    'proj-3': {
        id: 'proj-3',
        name: 'Q3 Marketing Campaign',
        description: 'Launch a new marketing campaign to drive user acquisition for the new mobile app.',
        deadline: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(),
        status: 'Off Track',
        progress: 75,
    },
     'proj-4': {
        id: 'proj-4',
        name: 'Internal Wiki Migration',
        description: 'Migrate all internal documentation from the old system to the new Confluence-based wiki.',
        deadline: new Date(new Date().setDate(new Date().getDate() + 5)).toISOString(),
        status: 'Completed',
        progress: 100,
    },
};

type ProjectState = {
  projects: Record<string, Project>;
  projectOrder: string[];
};

type ProjectActions = {
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProject: (projectId: string, project: Partial<Omit<Project, 'id' | 'deadline'> & { deadline?: string }>) => void;
  deleteProject: (projectId: string) => void;
};

type ProjectStore = ProjectState & ProjectActions;

const useProjectStore = create<ProjectStore>()(
  persist(
    (set, get) => ({
      projects: initialProjects,
      projectOrder: Object.keys(initialProjects),
      addProject: (project) => {
        const newProjectId = `project-${Date.now()}`;
        const newProject: Project = { id: newProjectId, ...project };

        set((state) => ({
          projects: { ...state.projects, [newProjectId]: newProject },
          projectOrder: [newProjectId, ...state.projectOrder],
        }));
      },
      updateProject: (projectId, projectUpdate) => {
        set((state) => ({
          projects: {
            ...state.projects,
            [projectId]: { ...state.projects[projectId], ...projectUpdate },
          },
        }));
      },
      deleteProject: (projectId) => {
        set((state) => {
            const { [projectId]: _, ...remainingProjects } = state.projects;
            return {
                projects: remainingProjects,
                projectOrder: state.projectOrder.filter((id) => id !== projectId),
            }
        });
      },
    }),
    {
      name: 'flowboard-project-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

const ProjectContext = createContext<ProjectStore | null>(null);

export const ProjectProvider = ({ children }: { children: React.ReactNode }) => {
    const store = useProjectStore();
    return React.createElement(ProjectContext.Provider, { value: store }, children);
}

export const useProjects = () => {
    const context = useContext(ProjectContext);
    if (!context) {
        throw new Error('useProjects must be used within a ProjectProvider');
    }
    return context;
}
