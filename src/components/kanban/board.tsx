"use client";
import { useBoard } from "@/hooks/use-board-store";
import { Column } from "./column";
import { DragDropContext, OnDragEndResponder } from "@hello-pangea/dnd";
import { useAuth } from "@/hooks/use-auth";

export function Board({ searchQuery, priorityFilter }: { searchQuery: string; priorityFilter: string }) {
  const columnOrder = useBoard(s => s.columnOrder);
  const columns = useBoard(s => s.columns);
  const moveTask = useBoard(s => s.actions.moveTask);
  const { user } = useAuth();

  const onDragEnd: OnDragEndResponder = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) {
      return;
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    moveTask(draggableId, source, destination, user?.email || 'Someone');
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-full min-h-0 w-full items-start gap-6">
        {columnOrder.map((columnId) => {
          const column = columns[columnId];
          if (!column) return null;
          return <Column key={column.id} column={column} searchQuery={searchQuery} priorityFilter={priorityFilter} />;
        })}
      </div>
    </DragDropContext>
  );
}
