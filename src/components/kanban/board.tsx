"use client";
import { useBoard } from "@/hooks/use-board-store";
import { Column } from "./column";

export function Board() {
  const { columnOrder, columns } = useBoard();

  return (
    <div className="flex h-full min-h-0 w-full items-start gap-6">
      {columnOrder.map((columnId) => {
        const column = columns[columnId];
        return <Column key={column.id} column={column} />;
      })}
    </div>
  );
}
