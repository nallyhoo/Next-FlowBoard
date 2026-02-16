'use client';

import { Board } from '@/components/kanban/board';
import { BoardProvider } from '@/hooks/use-board-store';
import { useProjects } from '@/hooks/use-project-store';
import { notFound, useRouter, useParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Filter, ArrowLeft } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';

export default function ProjectBoardPage() {
  const params = useParams<{ projectId: string }>();
  const { projects } = useProjects();
  const project = projects[params.projectId];
  const router = useRouter();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [priorityFilter, setPriorityFilter] = React.useState('all');

  if (!project) {
    return notFound();
  }

  return (
    <BoardProvider projectId={params.projectId}>
      <div className="flex flex-col h-[calc(100vh-4rem)]">
        <header className="flex-shrink-0 p-4 lg:px-6 lg:py-3 border-b bg-card">
          <div className="flex items-center justify-between gap-4">
             <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => router.push('/dashboard/projects')} className="h-8 w-8">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <h1 className="text-xl font-bold truncate">{project.name}</h1>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tasks..."
                  className="pl-10 w-48 lg:w-64 h-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                 <Filter className="h-4 w-4 text-muted-foreground" />
                 <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="w-32 lg:w-40 h-9">
                        <SelectValue placeholder="Filter by priority" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Priorities</SelectItem>
                        <SelectItem value="Urgent">Urgent</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-x-auto p-4 lg:p-6 bg-background">
          <Board searchQuery={searchQuery} priorityFilter={priorityFilter} />
        </main>
      </div>
    </BoardProvider>
  );
}
