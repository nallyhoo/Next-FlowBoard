import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, ListTodo, ListChecks, CalendarClock } from 'lucide-react';

const stats = [
    { title: "Total Projects", value: "12", icon: FolderKanban },
    { title: "Total Tasks", value: "86", icon: ListTodo },
    { title: "Completed Tasks", value: "54", icon: ListChecks },
    { title: "Overdue Tasks", value: "5", icon: CalendarClock },
];

export function StatsCards() {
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
