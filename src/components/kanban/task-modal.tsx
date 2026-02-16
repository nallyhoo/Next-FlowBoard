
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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
import type { Activity, Task } from "@/lib/types";
import { CalendarIcon, Trash, Sparkles, Send, MessageSquare, Activity as ActivityIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { aiTaskDescriptionAssistant } from "@/ai/flows/ai-task-description-assistant-flow";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { cn } from "@/lib/utils";
import { format, formatDistanceToNow } from "date-fns";
import { Calendar } from "../ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { ScrollArea } from "../ui/scroll-area";
import { Badge } from "@/components/ui/badge";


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
  const allColumns = useBoard(s => s.columns);
  const columnOrder = useBoard(s => s.columnOrder);

  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const { toast } = useToast();

  const isEditMode = task !== undefined;
  
  const taskColumnId = isEditMode ? Object.keys(tasksInColumn).find(colId => tasksInColumn[colId].includes(task.id)) : columnId;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: 'Medium',
      dueDate: undefined,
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
            description: 'Could not generate description. Please try again.',
        });
    } finally {
        setIsAiLoading(false);
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    const taskData = { ...values, dueDate: values.dueDate?.toISOString() };

    if (isEditMode && task) {
        const updates: Partial<Omit<Task, 'id' | 'comments' | 'activity'>> = {};
        if (task.title !== taskData.title) updates.title = taskData.title;
        if (task.description !== taskData.description) updates.description = taskData.description;
        if (task.priority !== taskData.priority) updates.priority = taskData.priority;
        if (task.dueDate !== taskData.dueDate) updates.dueDate = taskData.dueDate;

        if(Object.keys(updates).length > 0) {
            actions.updateTask(task.id, updates, user?.email || "Someone");
        }
      toast({ title: "Task updated" });
    } else if (columnId) {
      actions.addTask(columnId, values.title, values.description || "", values.priority, values.dueDate?.toISOString(), user?.email || "Someone");
      toast({ title: "Task created" });
    }
    
    setOpen(false);
  };
  
  const handleDelete = () => {
    if (isEditMode && task && taskColumnId) {
      actions.deleteTask(task.id, taskColumnId);
      toast({ title: "Task deleted", variant: "destructive" });
      setOpen(false);
    }
  };

  const handleStatusChange = (newColumnId: string) => {
    if (isEditMode && task && taskColumnId && newColumnId !== taskColumnId) {
        actions.moveTaskToColumn(task.id, newColumnId, taskColumnId, user?.email || 'Someone');
        toast({ title: "Task status updated" });
    }
  };
  
  const handleAddComment = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const input = formEl.elements.namedItem('comment-input') as HTMLInputElement;
    const content = input.value.trim();
    if (content && task && user) {
        actions.addComment(task.id, content, user.email);
        input.value = '';
    }
  };

  const handleDeleteComment = (commentId: string) => {
    if (task) {
      actions.deleteComment(task.id, commentId);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[680px]">
        {isEditMode && task ? (
             <Tabs defaultValue="details" className="h-[520px] flex flex-col">
                <DialogHeader className="flex-row items-center pr-10">
                    <DialogTitle className="flex-1 truncate pr-4">{task.title}</DialogTitle>
                    <TabsList>
                        <TabsTrigger value="details">Details</TabsTrigger>
                        <TabsTrigger value="comments">
                            <MessageSquare className="h-4 w-4 mr-2" /> Comments <Badge className="ml-2 h-5 w-5 justify-center p-0">{(task.comments || []).length}</Badge>
                        </TabsTrigger>
                        <TabsTrigger value="activity">
                             <ActivityIcon className="h-4 w-4 mr-2" /> Activity
                        </TabsTrigger>
                    </TabsList>
                </DialogHeader>

                <TabsContent value="details" className="flex-1 overflow-hidden">
                    <ScrollArea className="h-full pr-6">
                        <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                <FormLabel>Title</FormLabel>
                                <FormControl><Input placeholder="e.g. Design new landing page" {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                <FormLabel className="flex items-center justify-between">
                                    <span>Description</span>
                                    <Button type="button" variant="ghost" size="sm" onClick={handleAiGenerate} disabled={isAiLoading || !form.getValues('title')} className="gap-2 text-primary hover:text-primary -mr-2">
                                        <Sparkles className="h-4 w-4"/>
                                        {isAiLoading ? "Generating..." : "AI Assistant"}
                                    </Button>
                                </FormLabel>
                                <FormControl><Textarea placeholder="Add more details about the task..." className="resize-none" rows={5} {...field} /></FormControl>
                                </FormItem>
                            )}/>
                             <div className="grid grid-cols-3 gap-4">
                                <FormField control={form.control} name="priority" render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Priority</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="Low">Low</SelectItem>
                                            <SelectItem value="Medium">Medium</SelectItem>
                                            <SelectItem value="High">High</SelectItem>
                                            <SelectItem value="Urgent">Urgent</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="dueDate" render={({ field }) => (
                                    <FormItem className="flex flex-col">
                                        <FormLabel>Due Date</FormLabel>
                                        <Popover><PopoverTrigger asChild><FormControl>
                                            <Button variant={"outline"} className={cn("pl-3 text-left font-normal",!field.value && "text-muted-foreground")}>
                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl></PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus/></PopoverContent>
                                        </Popover>
                                    </FormItem>
                                )}/>
                                 <FormItem>
                                    <FormLabel>Status</FormLabel>
                                    <Select onValueChange={handleStatusChange} defaultValue={taskColumnId}>
                                        <SelectTrigger><SelectValue placeholder="Select a status" /></SelectTrigger>
                                        <SelectContent>
                                            {columnOrder.map(colId => (
                                                <SelectItem key={colId} value={colId}>{allColumns[colId].title}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormItem>
                            </div>
                            <DialogFooter className="pt-4 !mt-8">
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button type="button" variant="outline" className="mr-auto border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash className="mr-2 h-4 w-4" />Delete</Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete the task.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                                <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                                <Button type="submit">Save Changes</Button>
                            </DialogFooter>
                        </form>
                        </Form>
                    </ScrollArea>
                </TabsContent>

                <TabsContent value="comments" className="flex flex-col h-full overflow-hidden">
                    <ScrollArea className="flex-1 -mx-6 px-6">
                        <div className="space-y-4 pr-6">
                            {(task.comments || []).length > 0 ? (task.comments || []).map(comment => (
                                <div key={comment.id} className="flex items-start gap-3 group">
                                    <Avatar className="h-8 w-8"><AvatarFallback>{comment.authorEmail.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold text-sm">{comment.authorEmail}</p>
                                            <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</p>
                                        </div>
                                        <p className="text-sm text-muted-foreground">{comment.content}</p>
                                    </div>
                                    {comment.authorEmail === user?.email && (
                                        <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => handleDeleteComment(comment.id)}><Trash className="h-4 w-4 text-destructive"/></Button>
                                    )}
                                </div>
                            )) : <p className="text-sm text-muted-foreground text-center py-8">No comments yet.</p>}
                        </div>
                    </ScrollArea>
                    <form onSubmit={handleAddComment} className="flex items-center gap-2 pt-4 border-t mt-auto">
                        <Avatar className="h-8 w-8"><AvatarFallback>{user?.email.charAt(0).toUpperCase()}</AvatarFallback></Avatar>
                        <Input name="comment-input" placeholder="Write a comment..." autoComplete="off" />
                        <Button type="submit" size="icon"><Send className="h-4 w-4" /></Button>
                    </form>
                </TabsContent>

                <TabsContent value="activity" className="flex-1 overflow-hidden">
                    <ScrollArea className="h-full pr-6">
                        <ul className="space-y-4">
                            {[...(task.activity || [])].reverse().map((act: Activity) => (
                                <li key={act.id} className="flex items-center gap-3">
                                    <ActivityIcon className="h-4 w-4 text-muted-foreground" />
                                    <div className="flex-1 text-sm">
                                        <span className="font-medium">{act.text.split(' ')[0]}</span>
                                        <span className="text-muted-foreground"> {act.text.substring(act.text.indexOf(' '))}</span>
                                    </div>
                                    <p className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(act.createdAt), { addSuffix: true })}</p>
                                </li>
                            ))}
                        </ul>
                    </ScrollArea>
                </TabsContent>
            </Tabs>
        ) : (
             <>
                <DialogHeader><DialogTitle>Add Task</DialogTitle></DialogHeader>
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl><Input placeholder="e.g. Design new landing page" {...field} /></FormControl>
                        <FormMessage />
                        </FormItem>
                    )}/>
                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem>
                        <FormLabel className="flex items-center justify-between">
                            <span>Description</span>
                            <Button type="button" variant="ghost" size="sm" onClick={handleAiGenerate} disabled={isAiLoading || !form.getValues('title')} className="gap-2 text-primary hover:text-primary -mr-2">
                                <Sparkles className="h-4 w-4"/>
                                {isAiLoading ? "Generating..." : "AI Assistant"}
                            </Button>
                        </FormLabel>
                        <FormControl><Textarea placeholder="Add more details about the task..." className="resize-none" {...field} /></FormControl>
                        </FormItem>
                    )}/>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="priority" render={({ field }) => (
                            <FormItem>
                            <FormLabel>Priority</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select priority" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="Low">Low</SelectItem>
                                    <SelectItem value="Medium">Medium</SelectItem>
                                    <SelectItem value="High">High</SelectItem>
                                    <SelectItem value="Urgent">Urgent</SelectItem>
                                </SelectContent>
                            </Select>
                            </FormItem>
                        )}/>
                        <FormField control={form.control} name="dueDate" render={({ field }) => (
                            <FormItem className="flex flex-col">
                            <FormLabel>Due Date</FormLabel>
                            <Popover><PopoverTrigger asChild><FormControl>
                                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl></PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus/></PopoverContent>
                            </Popover>
                            </FormItem>
                        )}/>
                    </div>
                    <DialogFooter className="pt-4">
                        <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
                        <Button type="submit">Add Task</Button>
                    </DialogFooter>
                </form>
                </Form>
             </>
        )}
      </DialogContent>
    </Dialog>
  );
}
