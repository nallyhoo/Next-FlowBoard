"use client";

import React, { createContext, useContext, useRef } from 'react';
import { create, useStore, type StoreApi } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { initialBoardState } from '@/lib/data';
import type { BoardState, Task } from '@/lib/types';
import type { DraggableLocation } from '@hello-pangea/dnd';

type BoardActions = {
    addTask: (columnId: string, title: string, description: string, priority?: Task['priority'], dueDate?: string) => void;
    updateTask: (taskId: string, updates: Partial<Omit<Task, 'id'>>) => void;
    deleteTask: (taskId: string, columnId: string) => void;
    moveTask: (draggableId: string, source: DraggableLocation, destination: DraggableLocation) => void;
};

export type BoardStoreState = BoardState & {
  actions: BoardActions;
};

export const createBoardStore = (projectId: string) => {
    return create(persist<BoardStoreState>(
        (set, get) => ({
            ...initialBoardState,
            actions: {
                addTask: (columnId, title, description, priority, dueDate) => {
                    const newTaskId = `task-${Date.now()}`;
                    const newTask: Task = { id: newTaskId, title, description, priority, dueDate };

                    set((state) => ({
                        tasks: { ...state.tasks, [newTaskId]: newTask },
                        tasksInColumn: {
                            ...state.tasksInColumn,
                            [columnId]: [...state.tasksInColumn[columnId], newTaskId],
                        },
                    }));
                },
                updateTask: (taskId, updates) => {
                    set((state) => ({
                        tasks: {
                            ...state.tasks,
                            [taskId]: { ...state.tasks[taskId], ...updates },
                        },
                    }));
                },
                deleteTask: (taskId, columnId) => {
                    set((state) => {
                        const { [taskId]: _, ...remainingTasks } = state.tasks;
                        return {
                            tasks: remainingTasks,
                            tasksInColumn: {
                                ...state.tasksInColumn,
                                [columnId]: state.tasksInColumn[columnId].filter((id) => id !== taskId),
                            },
                        };
                    });
                },
                moveTask: (draggableId, source, destination) => {
                     set(state => {
                        const newBoardState = { ...state };
                        const sourceCol = newBoardState.tasksInColumn[source.droppableId];
                        const destCol = newBoardState.tasksInColumn[destination.droppableId];

                        if (!sourceCol || !destCol) return state;

                        if (source.droppableId === destination.droppableId) {
                            const newTasks = Array.from(sourceCol);
                            const [removed] = newTasks.splice(source.index, 1);
                            newTasks.splice(destination.index, 0, removed);
                            newBoardState.tasksInColumn[source.droppableId] = newTasks;
                        } else {
                            const sourceTasks = Array.from(sourceCol);
                            const [removed] = sourceTasks.splice(source.index, 1);
                            const destTasks = Array.from(destCol);
                            destTasks.splice(destination.index, 0, removed);
                            newBoardState.tasksInColumn[source.droppableId] = sourceTasks;
                            newBoardState.tasksInColumn[destination.droppableId] = destTasks;
                        }
                        return newBoardState;
                    });
                },
            },
        }),
        {
            name: `flowboard-board-${projectId}`,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                tasks: state.tasks,
                columns: state.columns,
                columnOrder: state.columnOrder,
                tasksInColumn: state.tasksInColumn
            }),
             onRehydrateStorage: () => (state) => {
                if (state) {
                    state.actions = { ...state.actions };
                }
            }
        }
    ));
}

export const BoardContext = createContext<StoreApi<BoardStoreState> | null>(null);

export const BoardProvider = ({ children, projectId }: { children: React.ReactNode; projectId: string }) => {
    const storeRef = useRef<StoreApi<BoardStoreState>>();
    if (!storeRef.current) {
        storeRef.current = createBoardStore(projectId);
    }
    return React.createElement(BoardContext.Provider, { value: storeRef.current }, children);
};

export const useBoard = <T,>(selector: (state: BoardStoreState) => T): T => {
    const store = useContext(BoardContext);
    if (!store) {
        throw new Error('useBoard must be used within a BoardProvider');
    }
    return useStore(store, selector);
};
