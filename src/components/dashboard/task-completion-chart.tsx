
"use client"

import { Line, LineChart, XAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartTooltip } from '@/components/ui/chart';

const chartConfig = {
    tasks: {
        label: "Tasks Completed",
        color: "hsl(var(--accent))",
    },
};

export function TaskCompletionChart({ data }: { data: { date: string, tasks: number }[] }) {
  if (!data || data.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Task Completion Over Time</CardTitle>
                <CardDescription>No data for the last 7 days.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-64">
                <p className="text-sm text-muted-foreground">No tasks completed recently.</p>
            </CardContent>
        </Card>
    )
  }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Completion Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
            <LineChart accessibilityLayer data={data} margin={{ left: 12, right: 12, top: 20 }}>
                <defs>
                    <linearGradient id="fillTasksLine" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-tasks)" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="var(--color-tasks)" stopOpacity={0.1} />
                    </linearGradient>
                </defs>
                <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                />
                <Line
                    dataKey="tasks"
                    type="natural"
                    stroke="var(--color-tasks)"
                    strokeWidth={2}
                    dot={false}
                />
            </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
