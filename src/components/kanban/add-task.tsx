"use client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { TaskModal } from "./task-modal";

export function AddTask({ columnId }: { columnId: string }) {
  return (
    <TaskModal columnId={columnId}>
      <Button variant="ghost" className="w-full justify-start text-muted-foreground">
        <Plus className="mr-2 h-4 w-4" />
        Add a task
      </Button>
    </TaskModal>
  );
}
