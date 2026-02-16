"use client";

import { useState, type ReactNode, useEffect } from "react";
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
import { CalendarIcon, Trash, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { aiTaskDescriptionAssistant } from "@/ai/flows/ai-task-description-assistant-flow";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "../ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  description: z.string().optional(),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']).optional(),
  dueDate: z.date().optional(),
});

type TaskModalProps = {
  children: ReactNode;
  task?: Task;
  columnId?: string;
};

export function TaskModal({ children, task, columnId }: TaskModalProps) {
  const actions = useBoard(s => s.actions);
  const tasksInColumn = useBoard(s => s.tasksInColumn);
  const [open, setOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const { toast } = useToast();

  const isEditMode = task !== undefined;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
      priority: task?.priority || 'Medium',
      dueDate: task?.dueDate ? new Date(task.dueDate) : undefined,
    },
  });
  
   useEffect(() => {
    if (open) {
      form.reset({
        title: task?.title || "",
        description: task?.description || "",
        priority: task?.priority || 'Medium',
        dueDate: task?.dueDate ? new Date(task.dueDate) : undefined,
      });
    }
  }, [open, task, form]);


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
    const taskData = {
        ...values,
        dueDate: values.dueDate?.toISOString(),
    };

    if (isEditMode && task) {
      actions.updateTask(task.id, taskData);
      toast({ title: "Task updated" });
    } else if (columnId) {
      actions.addTask(columnId, values.title, values.description || "", values.priority, values.dueDate?.toISOString());
      toast({ title: "Task created" });
    }
    
    setOpen(false);
  };
  
  const handleDelete = () => {
    if (isEditMode && task) {
      const taskColumnId = Object.keys(tasksInColumn).find(colId => tasksInColumn[colId].includes(task.id));
        if (taskColumnId) {
            actions.deleteTask(task.id, taskColumnId);
            toast({ title: "Task deleted", variant: "destructive" });
            setOpen(false);
        }
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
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
                      disabled={isAiLoading || !form.getValues('title')}
                      className="gap-2 text-primary hover:text-primary -mr-2"
                    >
                      <Sparkles className="h-4 w-4"/>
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
            <div className="grid grid-cols-2 gap-4">
               <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Priority</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Low">Low</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Due Date</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button
                            variant={"outline"}
                            className={cn(
                                "pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                            )}
                            >
                            {field.value ? (
                                format(field.value, "PPP")
                            ) : (
                                <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <DialogFooter className="pt-4">
              {isEditMode && (
                <Button type="button" variant="outline" onClick={handleDelete} className="mr-auto border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive">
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
