
"use client"

import { Pie, PieChart, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';

type ChartData = {
    name: string;
    value: number;
    fill: string;
}[];

const chartConfig = {
    tasks: {
        label: 'Tasks',
    },
};

export function TasksByStatusPieChart({ data }: { data: ChartData }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Tasks by Status</CardTitle>
                <CardDescription>Current distribution of tasks across the board.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-64 w-full">
                    <PieChart>
                         <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
                        <Pie data={data} dataKey="value" nameKey="name" innerRadius={0} outerRadius={80} paddingAngle={2}>
                            {data.map((entry) => (
                                <Cell key={`cell-${entry.name}`} fill={entry.fill} />
                            ))}
                        </Pie>
                        <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                    </PieChart>
                </ChartContainer>
            </CardContent>
        </Card>
    );
}

