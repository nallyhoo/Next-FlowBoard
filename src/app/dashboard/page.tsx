"use client";

import { StatsCards } from "@/components/dashboard/stats-cards";
import { TasksByStatusChart } from "@/components/dashboard/tasks-by-status-chart";
import { TaskCompletionChart } from "@/components/dashboard/task-completion-chart";

export default function DashboardPage() {
  return (
    <main className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <StatsCards />
            <div className="grid gap-6 md:grid-cols-2">
                <TasksByStatusChart />
                <TaskCompletionChart />
            </div>
        </div>
    </main>
  );
}
