"use client";

import type { Project } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CalendarIcon, MoreVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { format, formatDistanceToNow } from 'date-fns';
import { ProjectModal } from "./project-modal";
import { Button } from "../ui/button";
import Link from "next/link";
import React from "react";

const statusColors: { [key in Project['status']]: string } = {
    'On Track': 'bg-green-500/20 text-green-700 border-green-500/30 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20',
    'At Risk': 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20',
    'Off Track': 'bg-red-500/20 text-red-700 border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
    'Completed': 'bg-blue-500/20 text-blue-700 border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
};

export function ProjectCard({ project }: { project: Project }) {
  const isOverdue = new Date(project.deadline) < new Date() && project.status !== 'Completed';

  return (
    <Card className="flex flex-col hover:shadow-lg transition-shadow w-full relative">
        <div className="absolute top-2 right-2 z-10">
            <ProjectModal project={project}>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4"/>
                    <span className="sr-only">Project options</span>
                </Button>
            </ProjectModal>
        </div>
        <Link href={`/dashboard/projects/${project.id}`} className="flex flex-col flex-grow">
            <CardHeader>
                <CardTitle className="text-lg pr-8">{project.name}</CardTitle>
                <CardDescription className="line-clamp-2 h-10">{project.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <div className="flex items-center text-sm text-muted-foreground">
                <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
                <time dateTime={project.deadline}>
                    {format(new Date(project.deadline), 'MMM d, yyyy')}
                </time>
                {isOverdue && <span className="ml-2 text-destructive text-xs">({formatDistanceToNow(new Date(project.deadline))} ago)</span>}
                </div>
            </CardContent>
            <CardFooter className="flex flex-col items-start gap-4">
                <div className="w-full">
                    <div className="flex justify-between items-center mb-1 text-xs">
                        <Badge variant="outline" className={cn("font-normal", statusColors[project.status])}>{project.status}</Badge>
                        <span className="font-medium text-muted-foreground">{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} aria-label={`${project.progress}% complete`} />
                </div>
            </CardFooter>
        </Link>
    </Card>
  );
}
