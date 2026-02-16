"use client"

import { Bar, BarChart } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartTooltip } from '@/components/ui/chart';

const chartData = [
  { status: 'To Do', tasks: 32 },
  { status: 'In Progress', tasks: 19 },
  { status: 'Done', tasks: 54 },
];

const chartConfig = {
    tasks: {
        label: "Tasks",
        color: "hsl(var(--primary))",
    },
};


export function TasksByStatusChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks by Status</CardTitle>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart accessibilityLayer data={chartData} margin={{ top: 20 }}>
                <defs>
                  <linearGradient id="fillTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--color-tasks)"
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--color-tasks)"
                      stopOpacity={0.1}
                    />
                  </linearGradient>
                </defs>
                <Bar dataKey="tasks" radius={4} fill="url(#fillTasks)" />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                />
            </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
