"use client";

import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useBoard } from "@/hooks/use-board-store";
import type { Task } from "@/lib/types";
import { Trash, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { aiTaskDescriptionAssistant } from "@/ai/flows/ai-task-description-assistant-flow";

const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  description: z.string().optional(),
});

type TaskModalProps = {
  children: ReactNode;
  task?: Task;
  columnId: string;
};

export function TaskModal({ children, task, columnId }: TaskModalProps) {
  const { addTask, updateTask, deleteTask } = useBoard();
  const [open, setOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const { toast } = useToast();

  const isEditMode = task !== undefined;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
    },
  });

  const handleAiGenerate = async () => {
    const title = form.getValues("title");
    if (!title) {
        toast({
            variant: 'destructive',
            title: 'Title is required',
            description: 'Please enter a title before generating a description.',
        });
        return;
    }
    setIsAiLoading(true);
    try {
        const result = await aiTaskDescriptionAssistant({ title });
        form.setValue("description", result.description);
    } catch (error) {
        console.error("AI description generation failed:", error);
        toast({
            variant: 'destructive',
            title: 'AI Assistant Error',
            description: 'Could not generate description.',
        });
    } finally {
        setIsAiLoading(false);
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (isEditMode) {
      updateTask(task.id, values.title, values.description || "");
      toast({ title: "Task updated" });
    } else {
      addTask(columnId, values.title, values.description || "");
      toast({ title: "Task created" });
    }
    form.reset({ title: "", description: "" });
    setOpen(false);
  };
  
  const handleDelete = () => {
    if (isEditMode) {
      deleteTask(task.id, columnId);
      toast({ title: "Task deleted" });
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Edit Task" : "Add Task"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Design new landing page" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center justify-between">
                    <span>Description</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleAiGenerate}
                      disabled={isAiLoading}
                      className="gap-2 text-accent-foreground hover:text-accent-foreground -mr-2"
                    >
                      <Sparkles className="h-4 w-4 text-accent"/>
                      {isAiLoading ? "Generating..." : "AI Assistant"}
                    </Button>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Add more details about the task..."
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              {isEditMode && (
                <Button type="button" variant="destructive" onClick={handleDelete} className="mr-auto">
                  <Trash className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              )}
               <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
