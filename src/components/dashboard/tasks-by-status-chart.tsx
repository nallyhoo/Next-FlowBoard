
"use client"

import { Bar, BarChart } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, ChartTooltip } from '@/components/ui/chart';

const chartConfig = {
    tasks: {
        label: "Tasks",
        color: "hsl(var(--primary))",
    },
};


export function TasksByStatusChart({ data }: { data: { status: string, tasks: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks by Status</CardTitle>
        <CardDescription>Current distribution of tasks across all projects.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-64 w-full">
            <BarChart accessibilityLayer data={data} margin={{ top: 20 }}>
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
