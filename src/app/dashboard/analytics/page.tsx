
"use client";

import { useState, useEffect } from 'react';
import { useProjects } from '@/hooks/use-project-store';
import { initialBoardState } from '@/lib/data';
import type { Task, BoardState } from '@/lib/types';
import Link from 'next/link';

import { AnalyticsCard } from '@/components/analytics/analytics-card';
import { TasksByStatusPieChart } from '@/components/analytics/tasks-by-status-pie-chart';
import { TasksByPriorityBarChart } from '@/components/analytics/tasks-by-priority-bar-chart';
import { CompletionDonutChart } from '@/components/analytics/completion-donut-chart';
import { Percent, ListTodo, ListChecks } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

type PersistedState = {
  state: BoardState;
  version: number;
};

type AggregatedStats = {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    productivity: number;
    tasksByStatus: { name: string; value: number; fill: string; }[];
    tasksByPriority: { name: string; value: number }[];
    completionData: { name: string; value: number; fill: string; }[];
};

const STATUS_CHART_COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];
const COMPLETION_CHART_COLORS = ["hsl(var(--chart-2))", "hsl(var(--chart-1))"];

function AnalyticsSkeleton() {
    return (
        <div className="animate-pulse">
            <h1 className="text-2xl font-bold mb-6"><Skeleton className="h-8 w-32" /></h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
    );
}

export default function AnalyticsPage() {
    const { projectOrder } = useProjects();
    const [stats, setStats] = useState<AggregatedStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        setLoading(true);
        let allTasksList: Task[] = [];
        const tasksInAllColumns: Record<string, string[]> = {};
        let allColumns: BoardState['columns'] = {};
        let columnOrder: string[] = [];

        projectOrder.forEach(projectId => {
            try {
                const rawData = localStorage.getItem(`flowboard-board-${projectId}`);
                const parsedData = rawData ? JSON.parse(rawData) : null;
                const boardData = parsedData ? (parsedData as PersistedState).state : initialBoardState;
                
                allTasksList.push(...Object.values(boardData.tasks || {}));
                allColumns = boardData.columns || {};
                columnOrder = boardData.columnOrder || [];

                for (const colId in boardData.tasksInColumn) {
                    if (!tasksInAllColumns[colId]) {
                        tasksInAllColumns[colId] = [];
                    }
                    tasksInAllColumns[colId].push(...boardData.tasksInColumn[colId]);
                }
            } catch (error) {
                console.error(`Error loading data for project ${projectId}:`, error);
            }
        });

        if (columnOrder.length === 0) {
            columnOrder = initialBoardState.columnOrder;
            allColumns = initialBoardState.columns;
        }

        const statusCounts = columnOrder.map((colId, index) => {
            const column = allColumns[colId];
            const count = tasksInAllColumns[colId]?.length || 0;
            return { name: column.title, value: count, fill: STATUS_CHART_COLORS[index % STATUS_CHART_COLORS.length] };
        });

        const priorityOrder = ['Low', 'Medium', 'High', 'Urgent'];
        const priorityCounts: Record<string, number> = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
        allTasksList.forEach(task => {
            if (task.priority) {
                priorityCounts[task.priority]++;
            }
        });
        const tasksByPriority = priorityOrder.map(p => ({ name: p, value: priorityCounts[p] }));

        const doneColumnId = Object.values(allColumns).find(c => c.title === 'Done')?.id;
        const completedTasks = doneColumnId && tasksInAllColumns[doneColumnId] ? tasksInAllColumns[doneColumnId].length : 0;
        const totalTasks = allTasksList.length;
        const pendingTasks = totalTasks - completedTasks;
        const completionData = [
            { name: 'Completed', value: completedTasks, fill: COMPLETION_CHART_COLORS[0] },
            { name: 'Pending', value: pendingTasks, fill: COMPLETION_CHART_COLORS[1] }
        ];
        
        const productivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        setStats({
            totalTasks,
            completedTasks,
            pendingTasks,
            productivity,
            tasksByStatus: statusCounts,
            tasksByPriority,
            completionData,
        });
        setLoading(false);
    }, [projectOrder]);

    if (loading) {
        return <AnalyticsSkeleton />;
    }
    
    if (!stats || stats.totalTasks === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-lg p-12 text-center h-full">
                <h3 className="text-xl font-bold tracking-tight text-foreground">
                    No data to display
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                    Create some tasks in your projects to see your analytics.
                </p>
                 <Button asChild>
                    <Link href="/dashboard/projects">Go to Projects</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="animate-in fade-in duration-300">
            <h1 className="text-2xl font-bold mb-6">Analytics</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <AnalyticsCard title="Productivity" value={`${stats.productivity}%`} icon={Percent} description="Completed tasks vs. total tasks" />
                <AnalyticsCard title="Total Tasks" value={stats.totalTasks.toString()} icon={ListTodo} />
                <AnalyticsCard title="Completed Tasks" value={stats.completedTasks.toString()} icon={ListChecks} />
                 <CompletionDonutChart data={stats.completionData} />
            </div>
            <div className="grid gap-6 mt-6 md:grid-cols-2">
                <TasksByStatusPieChart data={stats.tasksByStatus} />
                <TasksByPriorityBarChart data={stats.tasksByPriority} />
            </div>
        </div>
    );
}

