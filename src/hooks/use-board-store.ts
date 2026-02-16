"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { initialBoardState } from '@/lib/data';
import type { BoardState, Task } from '@/lib/types';
import React, { createContext, useContext } from 'react';

type BoardActions = {
  addTask: (columnId: string, title: string, description: string) => void;
  updateTask: (taskId: string, newTitle: string, newDescription: string) => void;
  deleteTask: (taskId: string, columnId: string) => void;
  moveTask: (taskId: string, sourceColumnId: string, destColumnId: string, destIndex: number) => void;
  setDraggedTask: (taskId: string | null) => void;
  draggedTask: string | null;
};

type BoardStore = BoardState & BoardActions;

const useBoardStore = create<BoardStore>()(
  persist(
    (set, get) => ({
      ...initialBoardState,
      draggedTask: null,
      setDraggedTask: (taskId) => set({ draggedTask: taskId }),
      addTask: (columnId, title, description) => {
        const newTaskId = `task-${Date.now()}`;
        const newTask: Task = { id: newTaskId, title, description };

        set((state) => ({
          tasks: { ...state.tasks, [newTaskId]: newTask },
          tasksInColumn: {
            ...state.tasksInColumn,
            [columnId]: [...state.tasksInColumn[columnId], newTaskId],
          },
        }));
      },
      updateTask: (taskId, newTitle, newDescription) => {
        set((state) => ({
          tasks: {
            ...state.tasks,
            [taskId]: { ...state.tasks[taskId], title: newTitle, description: newDescription },
          },
        }));
      },
      deleteTask: (taskId, columnId) => {
        const { [taskId]: _, ...remainingTasks } = get().tasks;
        set((state) => ({
          tasks: remainingTasks,
          tasksInColumn: {
            ...state.tasksInColumn,
            [columnId]: state.tasksInColumn[columnId].filter((id) => id !== taskId),
          },
        }));
      },
      moveTask: (taskId, sourceColumnId, destColumnId, destIndex) => {
        set((state) => {
          const sourceTaskIds = [...state.tasksInColumn[sourceColumnId]];
          const destTaskIds = [...state.tasksInColumn[destColumnId]];

          const [movedTask] = sourceTaskIds.splice(sourceTaskIds.indexOf(taskId), 1);
          
          if (sourceColumnId === destColumnId) {
             destTaskIds.splice(destTaskIds.indexOf(taskId), 1);
             destTaskIds.splice(destIndex, 0, movedTask);
             return {
                tasksInColumn: {
                    ...state.tasksInColumn,
                    [destColumnId]: destTaskIds,
                }
             }
          }

          destTaskIds.splice(destIndex, 0, movedTask);
          
          return {
            tasksInColumn: {
              ...state.tasksInColumn,
              [sourceColumnId]: sourceTaskIds,
              [destColumnId]: destTaskIds,
            },
          };
        });
      },
    }),
    {
      name: 'flowboard-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

const BoardContext = createContext<BoardStore | null>(null);

export const BoardProvider = ({ children }: { children: React.ReactNode }) => {
    const store = useBoardStore();
    return React.createElement(BoardContext.Provider, { value: store }, children);
}

export const useBoard = () => {
    const context = useContext(BoardContext);
    if (!context) {
        throw new Error('useBoard must be used within a BoardProvider');
    }
    return context;
}
