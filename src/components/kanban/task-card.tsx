"use client";

import type { Task } from "@/lib/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { TaskModal } from "./task-modal";
import { Draggable } from "@hello-pangea/dnd";
import { GripVertical, Calendar, UserCircle } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "../ui/avatar";

const priorityColors: { [key in NonNullable<Task['priority']>]: string } = {
    Urgent: 'bg-red-500/20 text-red-700 border-red-500/30 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20',
    High: 'bg-orange-500/20 text-orange-700 border-orange-500/30 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20',
    Medium: 'bg-yellow-500/20 text-yellow-700 border-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20',
    Low: 'bg-blue-500/20 text-blue-700 border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20',
};

export function TaskCard({ task, index }: { task: Task; index: number }) {
  
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={cn(snapshot.isDragging ? "shadow-xl scale-105" : "shadow-sm")}
        >
          <TaskModal task={task}>
            <Card className="bg-card hover:bg-card/90 transition-colors">
              <CardHeader className="p-3 pb-2 flex-row items-start justify-between">
                <CardTitle className="text-base font-medium">{task.title}</CardTitle>
                <div {...provided.dragHandleProps} className="cursor-grab text-muted-foreground hover:text-foreground p-1 -mt-1 -mr-1">
                    <GripVertical className="h-5 w-5" />
                </div>
              </CardHeader>
              {task.description && (
                <CardContent className="p-3 pt-0">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {task.description}
                  </p>
                </CardContent>
              )}
              <CardFooter className="p-3 pt-2 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {task.priority && (
                         <Badge variant="outline" className={cn("font-normal text-xs", priorityColors[task.priority])}>
                            {task.priority}
                        </Badge>
                    )}
                    {task.dueDate && (
                        <div className="flex items-center text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3 mr-1" />
                            {format(new Date(task.dueDate), 'MMM d')}
                        </div>
                    )}
                  </div>
                  <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                          <UserCircle className="h-5 w-5" />
                      </AvatarFallback>
                  </Avatar>
              </CardFooter>
            </Card>
          </TaskModal>
        </div>
      )}
    </Draggable>
  );
}
