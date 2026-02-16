"use client";

import { useState } from "react";
import type { Column as ColumnType } from "@/lib/types";
import { useBoard } from "@/hooks/use-board-store";
import { TaskCard } from "./task-card";
import { AddTask } from "./add-task";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function Column({ column }: { column: ColumnType }) {
  const { tasks, tasksInColumn, draggedTask, moveTask } = useBoard();
  const columnTasks = tasksInColumn[column.id]?.map((taskId) => tasks[taskId]).filter(Boolean) || [];
  const [isOver, setIsOver] = useState(false);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!draggedTask) return;
    
    const sourceColumnId = Object.keys(tasksInColumn).find(colId => tasksInColumn[colId].includes(draggedTask));
    if (!sourceColumnId) return;

    // A simple drop at the end of the list
    moveTask(draggedTask, sourceColumnId, column.id, columnTasks.length);
    setIsOver(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    setIsOver(false);
  };
  
  return (
    <Card 
        className={cn("h-full w-80 min-w-80 flex flex-col", isOver ? "bg-accent/20" : "")}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
    >
      <CardHeader className="flex-shrink-0">
        <CardTitle className="flex items-center justify-between">
          <span>{column.title}</span>
          <span className="text-sm font-medium text-muted-foreground">{columnTasks.length}</span>
        </CardTitle>
      </CardHeader>
      <ScrollArea className="flex-1">
        <CardContent className="flex flex-col gap-4 h-full">
          {columnTasks.length > 0 ? (
            columnTasks.map((task) => (
              <TaskCard key={task.id} task={task} columnId={column.id} />
            ))
          ) : (
            <div className={cn("flex-1 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center text-sm text-muted-foreground transition-colors",
              isOver && draggedTask ? "bg-primary/10 border-primary" : ""
            )}>
              <p>Drop tasks here</p>
            </div>
          )}
        </CardContent>
      </ScrollArea>
      <div className="p-4 pt-0 flex-shrink-0">
        <AddTask columnId={column.id} />
      </div>
    </Card>
  );
}
