
"use client";

import type { Column as ColumnType } from "@/lib/types";
import { useBoard } from "@/hooks/use-board-store";
import { TaskCard } from "./task-card";
import { AddTask } from "./add-task";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Droppable } from "@hello-pangea/dnd";
import React from "react";

export function Column({ column, searchQuery, priorityFilter }: { column: ColumnType, searchQuery: string, priorityFilter: string }) {
  const tasks = useBoard(s => s.tasks);
  const tasksInColumnIds = useBoard(s => s.tasksInColumn[column.id]) || [];
  
  const columnTasks = tasksInColumnIds.map(taskId => tasks[taskId]).filter(Boolean);

  const filteredTasks = React.useMemo(() => {
    return columnTasks.filter(task => {
        if (!task) return false;
        const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = priorityFilter === 'all' || task.priority === priorityFilter;
        return matchesSearch && matchesFilter;
    });
  }, [columnTasks, searchQuery, priorityFilter]);

  return (
    <Card className="h-full w-80 min-w-80 flex flex-col bg-muted/50">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="flex items-center justify-between">
          <span className="text-lg">{column.title}</span>
          <span className="text-sm font-medium text-muted-foreground">{filteredTasks.length}</span>
        </CardTitle>
      </CardHeader>
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <ScrollArea 
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 transition-colors rounded-b-lg ${snapshot.isDraggingOver ? 'bg-accent/10' : ''}`}
          >
            <CardContent className="flex flex-col gap-4 h-full p-4 pt-0">
              {filteredTasks.map((task, index) => (
                <TaskCard key={task.id} task={task} index={index} />
              ))}
              {provided.placeholder}
              {filteredTasks.length === 0 && !snapshot.isDraggingOver && (
                <div className="flex-1 rounded-lg border-2 border-dashed border-muted-foreground/20 flex items-center justify-center text-sm text-muted-foreground min-h-24">
                    <p>{searchQuery || priorityFilter !== 'all' ? 'No matching tasks' : 'No tasks in this column'}</p>
                </div>
              )}
            </CardContent>
          </ScrollArea>
        )}
      </Droppable>
      <div className="p-2 flex-shrink-0">
        <AddTask columnId={column.id} />
      </div>
    </Card>
  );
}
