
"use client";

import { useState, useEffect } from 'react';
import { StatsCards } from "@/components/dashboard/stats-cards";
import { TasksByStatusChart } from "@/components/dashboard/tasks-by-status-chart";
import { TaskCompletionChart } from "@/components/dashboard/task-completion-chart";
import { useProjects } from '@/hooks/use-project-store';
import type { Task, BoardState, Project } from '@/lib/types';
import { initialBoardState } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

type PersistedState = {
  state: BoardState;
  version: number;
};

type AggregatedStats = {
    totalProjects: number;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
    tasksByStatus: { status: string; tasks: number }[];
    completionOverTime: { date: string, tasks: number }[];
};

function DashboardSkeleton() {
    return (
        <div className="animate-pulse">
            <h1 className="text-2xl font-bold mb-6"><Skeleton className="h-8 w-32" /></h1>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
            </div>
            <div className="grid gap-6 mt-6 md:grid-cols-2">
                <Skeleton className="h-80" />
                <Skeleton className="h-80" />
            </div>
        </div>
    )
}

export default function DashboardPage() {
    const { projects, projectOrder } = useProjects();
    const [stats, setStats] = useState<AggregatedStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        setLoading(true);
        let allTasksList: Task[] = [];
        let allColumns: BoardState['columns'] = {};
        const completions: Record<string, number> = {};

        projectOrder.forEach(projectId => {
            try {
                const rawData = localStorage.getItem(`flowboard-board-${projectId}`);
                const parsedData = rawData ? JSON.parse(rawData) : null;
                const boardData = parsedData ? (parsedData as PersistedState).state : initialBoardState;
                
                const projectTasks = Object.values(boardData.tasks || {});
                allTasksList.push(...projectTasks);

                if (!allColumns || Object.keys(allColumns).length === 0) {
                  allColumns = boardData.columns || initialBoardState.columns;
                }

                const doneColumnId = Object.values(allColumns).find(c => c.title === 'Done')?.id;
                if (doneColumnId) {
                    (boardData.activity || []).forEach(activity => {
                        if (activity.text.includes(`to "${allColumns[doneColumnId].title}"`)) {
                            const date = new Date(activity.createdAt).toISOString().split('T')[0];
                            completions[date] = (completions[date] || 0) + 1;
                        }
                    });
                }
            } catch (error) {
                console.error(`Error loading data for project ${projectId}:`, error);
            }
        });
        
        const totalProjects = projectOrder.length;
        const totalTasks = allTasksList.length;

        const doneColumnId = Object.values(allColumns).find(c => c.title === 'Done')?.id;
        const completedTasks = allTasksList.filter(t => {
            // A bit of a trick: we need to find which column the task is in.
            // This is not efficient, but it's the only way with the current data structure.
             for (const projectId of projectOrder) {
                const rawData = localStorage.getItem(`flowboard-board-${projectId}`);
                if (!rawData) continue;
                const boardData = (JSON.parse(rawData) as PersistedState).state;
                if (boardData.tasksInColumn[doneColumnId]?.includes(t.id)) {
                    return true;
                }
            }
            return false;
        }).length;

        const overdueTasks = allTasksList.filter(t => t.dueDate && new Date(t.dueDate) < new Date()).length;

        const tasksByStatus: { status: string; tasks: number }[] = Object.values(allColumns).map(col => ({
            status: col.title,
            tasks: allTasksList.filter(task => {
                for (const projectId of projectOrder) {
                    const rawData = localStorage.getItem(`flowboard-board-${projectId}`);
                    if (!rawData) continue;
                    const boardData = (JSON.parse(rawData) as PersistedState).state;
                    if (boardData.tasksInColumn[col.id]?.includes(task.id)) {
                        return true;
                    }
                }
                return false;
            }).length
        }));
        
        const sortedDates = Object.keys(completions).sort((a,b) => new Date(a).getTime() - new Date(b).getTime());
        const completionOverTime = sortedDates.slice(-7).map(date => ({ date, tasks: completions[date] }));


        setStats({
            totalProjects,
            totalTasks,
            completedTasks,
            overdueTasks,
            tasksByStatus,
            completionOverTime,
        });
        setLoading(false);
    }, [projects, projectOrder]);

    if (loading) {
        return <DashboardSkeleton />;
    }

    if (!stats || stats.totalProjects === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg p-12 text-center h-full">
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                    Welcome to FlowBoard!
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                    Get started by creating your first project.
                </p>
                 <Button asChild>
                    <Link href="/dashboard/projects">Create a Project</Link>
                </Button>
            </div>
        );
    }
  
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <StatsCards 
            totalProjects={stats.totalProjects}
            totalTasks={stats.totalTasks}
            completedTasks={stats.completedTasks}
            overdueTasks={stats.overdueTasks}
        />
        <div className="grid gap-6 md:grid-cols-2">
            <TasksByStatusChart data={stats.tasksByStatus} />
            <TaskCompletionChart data={stats.completionOverTime} />
        </div>
    </div>
  );
}
