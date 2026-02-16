import type { BoardState } from './types';

export const initialBoardState: BoardState = {
  tasks: {
    'task-1': { id: 'task-1', title: 'Plan project kickoff', description: 'Schedule meeting with stakeholders, prepare agenda, and send out invites.', priority: 'High', dueDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString(), comments: [], activity: [] },
    'task-2': { id: 'task-2', title: 'Draft initial designs', description: 'Create wireframes and mockups for the main screens of the application.', priority: 'Medium', comments: [], activity: [] },
    'task-3': { id: 'task-3', title: 'Set up development environment', description: 'Install necessary tools and configure local development server.', priority: 'High', comments: [], activity: [] },
    'task-4': { id: 'task-4', title: 'User authentication flow', description: 'Implement login and registration pages. Connect to backend service.', priority: 'Urgent', dueDate: new Date(new Date().setDate(new Date().getDate() + 7)).toISOString(), comments: [], activity: [] },
    'task-5': { id: 'task-5', title: 'Review feature PRs', description: 'Go over the pull requests for the new features and provide feedback.', priority: 'Medium', comments: [], activity: [] },
    'task-6': { id: 'task-6', title: 'Deploy to staging', description: 'Push the latest build to the staging server for QA testing.', priority: 'High', comments: [], activity: [] },
    'task-7': { id: 'task-7', title: 'Fix reported bugs', description: 'Address the bugs reported by the QA team from the latest staging deployment.', priority: 'Urgent', comments: [], activity: [] },
    'task-8': { id: 'task-8', title: 'Finalize UI components', description: 'Polish and finalize all the UI components for the design system.', priority: 'Low', comments: [], activity: [] },
  },
  columns: {
    'column-1': { id: 'column-1', title: 'Backlog' },
    'column-2': { id: 'column-2', title: 'To Do' },
    'column-3': { id: 'column-3', title: 'In Progress' },
    'column-4': { id: 'column-4', title: 'Review' },
    'column-5': { id: 'column-5', title: 'Done' },
  },
  columnOrder: ['column-1', 'column-2', 'column-3', 'column-4', 'column-5'],
  tasksInColumn: {
    'column-1': ['task-1', 'task-2', 'task-3'],
    'column-2': ['task-4'],
    'column-3': ['task-5'],
    'column-4': ['task-6', 'task-7'],
    'column-5': ['task-8'],
  },
};
