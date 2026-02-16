"use client";

import { Board } from "@/components/kanban/board";
import { BoardProvider } from "@/hooks/use-board-store";

export default function ProjectsPage() {
  return (
    <BoardProvider>
      <main className="flex-1 overflow-x-auto p-4 lg:p-6">
        <Board />
      </main>
    </BoardProvider>
  );
}
