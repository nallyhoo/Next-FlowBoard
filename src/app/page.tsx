"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/header";
import { Board } from "@/components/kanban/board";
import { BoardProvider } from "@/hooks/use-board-store";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && !loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router, isClient]);

  if (loading || !user || !isClient) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <BoardProvider>
      <div className="flex h-screen w-full flex-col bg-background font-sans">
        <AppHeader />
        <main className="flex-1 overflow-x-auto p-4 lg:p-6">
          <Board />
        </main>
      </div>
    </BoardProvider>
  );
}
