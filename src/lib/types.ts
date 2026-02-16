export type Project = {
  id: string;
  name: string;
  description: string;
  deadline: string; // ISO date string
  status: 'On Track' | 'At Risk' | 'Off Track' | 'Completed';
  progress: number; // 0-100
};

export type Comment = {
  id: string;
  content: string;
  authorEmail: string;
  createdAt: string; // ISO date string
};

export type Activity = {
  id: string;
  text: string;
  createdAt: string; // ISO date string
};

export type Task = {
  id: string;
  title: string;
  description: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
  dueDate?: string; // ISO date string
  comments: Comment[];
  activity: Activity[];
};

export type Column = {
  id: string;
  title: string;
};

export type BoardState = {
  tasks: Record<string, Task>;
  columns: Record<string, Column>;
  columnOrder: string[];
  tasksInColumn: Record<string, string[]>;
};

export type User = {
  id: string;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
};
