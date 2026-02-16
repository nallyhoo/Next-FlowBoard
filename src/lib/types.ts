export type Project = {
  id: string;
  name: string;
  description: string;
  deadline: string; // ISO date string
  status: 'On Track' | 'At Risk' | 'Off Track' | 'Completed';
  progress: number; // 0-100
};

export type Task = {
  id: string;
  title: string;
  description: string;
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
