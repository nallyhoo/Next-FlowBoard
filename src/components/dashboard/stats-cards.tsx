
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, ListTodo, ListChecks, CalendarClock } from 'lucide-react';

type StatsCardsProps = {
    totalProjects: number;
    totalTasks: number;
    completedTasks: number;
    overdueTasks: number;
};

export function StatsCards({ totalProjects, totalTasks, completedTasks, overdueTasks }: StatsCardsProps) {
    const stats = [
        { title: "Total Projects", value: totalProjects.toString(), icon: FolderKanban },
        { title: "Total Tasks", value: totalTasks.toString(), icon: ListTodo },
        { title: "Completed Tasks", value: completedTasks.toString(), icon: ListChecks },
        { title: "Overdue Tasks", value: overdueTasks.toString(), icon: CalendarClock },
    ];
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
                <Card key={stat.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                        <stat.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stat.value}</div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
