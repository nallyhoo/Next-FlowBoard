"use client";

import type { Task } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBoard } from "@/hooks/use-board-store";
import { TaskModal } from "./task-modal";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function TaskCard({ task, columnId }: { task: Task; columnId: string }) {
  const { setDraggedTask } = useBoard();
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = () => {
    setDraggedTask(task.id);
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setIsDragging(false);
  };

  return (
    <TaskModal task={task} columnId={columnId}>
      <Card
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        className={cn(
          "cursor-grab active:cursor-grabbing hover:shadow-md hover:-translate-y-1 transition-transform",
          isDragging ? "opacity-50" : "opacity-100"
        )}
      >
        <CardHeader className="p-4 pb-2">
          <CardTitle className="text-base">{task.title}</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {task.description}
          </p>
        </CardContent>
      </Card>
    </TaskModal>
  );
}
