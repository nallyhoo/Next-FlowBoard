import type { BoardState } from './types';

export const initialBoardState: BoardState = {
  tasks: {
    'task-1': { id: 'task-1', title: 'Welcome to FlowBoard!', description: 'This is your first task. Drag me to another column!' },
  },
  columns: {
    'column-1': { id: 'column-1', title: 'To Do' },
    'column-2': { id: 'column-2', title: 'In Progress' },
    'column-3': { id: 'column-3', title: 'Done' },
  },
  columnOrder: ['column-1', 'column-2', 'column-3'],
  tasksInColumn: {
    'column-1': ['task-1'],
    'column-2': [],
    'column-3': [],
  },
};
