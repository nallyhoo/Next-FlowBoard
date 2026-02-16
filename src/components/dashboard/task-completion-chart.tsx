"use client"

import { Line, LineChart, XAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartTooltip } from '@/components/ui/chart';

const chartData = [
  { date: '2024-07-01', tasks: 5 },
  { date: '2024-07-02', tasks: 7 },
  { date: '2024-07-03', tasks: 4 },
  { date: '2024-07-04', tasks: 9 },
  { date: '2024-07-05', tasks: 12 },
  { date: '2024-07-06', tasks: 8 },
  { date: '2024-07-07', tasks: 15 },
];

const chartConfig = {
    tasks: {
        label: "Tasks Completed",
        color: "hsl(var(--accent))",
    },
};

export function TaskCompletionChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Task Completion Over Time</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
            <LineChart accessibilityLayer data={chartData} margin={{ left: 12, right: 12, top: 20 }}>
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
