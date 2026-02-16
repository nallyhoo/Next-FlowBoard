"use client";

import React, { createContext, useContext, useRef } from 'react';
import { create, useStore, type StoreApi } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { initialBoardState } from '@/lib/data';
import type { BoardState, Task, Comment, Activity } from '@/lib/types';
import type { DraggableLocation } from '@hello-pangea/dnd';

type BoardActions = {
    addTask: (columnId: string, title: string, description: string, priority?: Task['priority'], dueDate?: string, actor?: string) => void;
    updateTask: (taskId: string, updates: Partial<Omit<Task, 'id' | 'comments' | 'activity'>>, actor: string) => void;
    deleteTask: (taskId: string, columnId: string) => void;
    moveTask: (draggableId: string, source: DraggableLocation, destination: DraggableLocation, actor: string) => void;
    addComment: (taskId: string, content: string, authorEmail: string) => void;
    deleteComment: (taskId: string, commentId: string) => void;
    moveTaskToColumn: (taskId: string, newColumnId: string, currentColumnId: string, actor: string) => void;
};


export type BoardStoreState = BoardState & {
  actions: BoardActions;
};

export const createBoardStore = (projectId: string) => {
    return create(persist<BoardStoreState>(
        (set, get) => ({
            ...initialBoardState,
            actions: {
                addTask: (columnId, title, description, priority, dueDate, actor = 'Someone') => {
                    const newTaskId = `task-${Date.now()}`;
                    const newTask: Task = { 
                        id: newTaskId, 
                        title, 
                        description, 
                        priority, 
                        dueDate,
                        comments: [],
                        activity: [{ id: `act-${Date.now()}`, text: `${actor} created this task.`, createdAt: new Date().toISOString() }],
                    };

                    set((state) => ({
                        tasks: { ...state.tasks, [newTaskId]: newTask },
                        tasksInColumn: {
                            ...state.tasksInColumn,
                            [columnId]: [...state.tasksInColumn[columnId], newTaskId],
                        },
                    }));
                },
                updateTask: (taskId, updates, actor) => {
                    const oldTask = get().tasks[taskId];
                    const activityLogs: Activity[] = [];

                    (Object.keys(updates) as Array<keyof typeof updates>).forEach(key => {
                        const oldValue = oldTask[key];
                        const newValue = updates[key];
                        if (String(oldValue) !== String(newValue)) {
                            let updateText = `updated ${key} from "${oldValue || 'none'}" to "${newValue || 'none'}"`;
                            
                            if (key === 'dueDate' && newValue) {
                                updateText = `updated due date to ${new Date(newValue).toLocaleDateString()}`;
                            } else if (key === 'dueDate' && !newValue) {
                                updateText = `removed the due date`;
                            } else if (key === 'description' && newValue) {
                                updateText = `updated the description.`;
                            }

                            activityLogs.push({
                                id: `act-${Date.now()}-${Math.random()}`,
                                text: `${actor} ${updateText}`,
                                createdAt: new Date().toISOString()
                            });
                        }
                    });
                    
                    if (activityLogs.length > 0) {
                        set((state) => ({
                            tasks: {
                                ...state.tasks,
                                [taskId]: { 
                                    ...state.tasks[taskId], 
                                    ...updates,
                                    activity: [...state.tasks[taskId].activity, ...activityLogs],
                                },
                            },
                        }));
                    }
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
                moveTask: (draggableId, source, destination, actor) => {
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

                            const sourceColumnTitle = newBoardState.columns[source.droppableId].title;
                            const destColumnTitle = newBoardState.columns[destination.droppableId].title;
                            const activity: Activity = {
                                id: `act-${Date.now()}`,
                                text: `${actor} moved this task from "${sourceColumnTitle}" to "${destColumnTitle}"`,
                                createdAt: new Date().toISOString(),
                            };
                            const taskToUpdate = newBoardState.tasks[draggableId];
                            if(taskToUpdate) {
                                taskToUpdate.activity = [...taskToUpdate.activity, activity];
                            }
                        }
                        return newBoardState;
                    });
                },
                 addComment: (taskId, content, authorEmail) => {
                    const newComment: Comment = {
                        id: `comment-${Date.now()}`,
                        content,
                        authorEmail,
                        createdAt: new Date().toISOString(),
                    };
                    set(state => ({
                        tasks: {
                            ...state.tasks,
                            [taskId]: {
                                ...state.tasks[taskId],
                                comments: [...state.tasks[taskId].comments, newComment],
                            }
                        }
                    }));
                },
                deleteComment: (taskId, commentId) => {
                    set(state => ({
                        tasks: {
                            ...state.tasks,
                            [taskId]: {
                                ...state.tasks[taskId],
                                comments: state.tasks[taskId].comments.filter(c => c.id !== commentId),
                            }
                        }
                    }));
                },
                moveTaskToColumn: (taskId, newColumnId, currentColumnId, actor) => {
                    set(state => {
                        if (currentColumnId === newColumnId) return state;

                        const sourceTasks = state.tasksInColumn[currentColumnId].filter(id => id !== taskId);
                        const destTasks = [...state.tasksInColumn[newColumnId], taskId];
                        
                        const sourceColumn = state.columns[currentColumnId].title;
                        const destColumn = state.columns[newColumnId].title;

                        const activity: Activity = {
                            id: `act-${Date.now()}`,
                            text: `${actor} moved this task from "${sourceColumn}" to "${destColumn}"`,
                            createdAt: new Date().toISOString(),
                        };

                        return {
                            ...state,
                            tasksInColumn: {
                                ...state.tasksInColumn,
                                [currentColumnId]: sourceTasks,
                                [newColumnId]: destTasks,
                            },
                             tasks: {
                                ...state.tasks,
                                [taskId]: {
                                    ...state.tasks[taskId],
                                    activity: [...state.tasks[taskId].activity, activity],
                                }
                            }
                        };
                    });
                }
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
