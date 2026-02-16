
'use client';

import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/components/providers';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Moon, Sun } from 'lucide-react';
import React from 'react';

const profileFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  avatar: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

const passwordFormSchema = z.object({
    currentPassword: z.string().min(1, { message: "Current password is required." }),
    newPassword: z.string().min(8, { message: "New password must be at least 8 characters." }),
});

export default function ProfilePage() {
    const { user, updateUser } = useAuth();
    const { theme, setTheme } = useTheme();
    const { toast } = useToast();

    const profileForm = useForm<z.infer<typeof profileFormSchema>>({
        resolver: zodResolver(profileFormSchema),
        defaultValues: {
            name: user?.name || '',
            avatar: user?.avatar || '',
        },
    });

    const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
        resolver: zodResolver(passwordFormSchema),
        defaultValues: {
            currentPassword: '',
            newPassword: '',
        },
    });
    
    React.useEffect(() => {
        if (user) {
            profileForm.reset({
                name: user.name || '',
                avatar: user.avatar || '',
            });
        }
    }, [user, profileForm]);


    function onProfileSubmit(values: z.infer<typeof profileFormSchema>) {
        updateUser(values);
        toast({ title: "Profile updated successfully!" });
    }
    
    function onPasswordSubmit(values: z.infer<typeof passwordFormSchema>) {
        console.log(values); // UI only as requested
        toast({ title: "Password changed successfully! (UI Only)" });
        passwordForm.reset();
    }
    
    const getInitials = (name?: string, email?: string) => {
        if (name) {
            const nameParts = name.split(' ');
            if (nameParts.length > 1) {
                return `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase();
            }
            return name.substring(0, 2).toUpperCase();
        }
        return email ? email.charAt(0).toUpperCase() : "?";
    };

    if (!user) {
        return null;
    }

    return (
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            <h1 className="text-2xl font-bold mb-6">Profile</h1>
            <div className="grid gap-6 max-w-3xl mx-auto">
                <Card>
                    <CardHeader>
                        <CardTitle>Account Information</CardTitle>
                        <CardDescription>Update your personal details here.</CardDescription>
                    </CardHeader>
                    <Form {...profileForm}>
                        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
                            <CardContent className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <Avatar className="h-20 w-20">
                                        <AvatarImage src={profileForm.watch('avatar')} alt={user.name} />
                                        <AvatarFallback className="text-3xl">
                                            {getInitials(user.name, user.email)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <FormField
                                        control={profileForm.control}
                                        name="avatar"
                                        render={({ field }) => (
                                            <FormItem className="flex-1">
                                            <FormLabel>Avatar URL</FormLabel>
                                            <FormControl>
                                                <Input placeholder="https://example.com/avatar.png" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={profileForm.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Your full name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" value={user.email} disabled />
                                </div>
                            </CardContent>
                             <CardFooter className="border-t px-6 py-4">
                                <Button type="submit">Save Changes</Button>
                            </CardFooter>
                        </form>
                    </Form>
                </Card>

                 <Card>
                    <CardHeader>
                        <CardTitle>Change Password</CardTitle>
                        <CardDescription>For security, we recommend using a strong password.</CardDescription>
                    </CardHeader>
                    <Form {...passwordForm}>
                        <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}>
                            <CardContent className="space-y-4">
                                <FormField
                                    control={passwordForm.control}
                                    name="currentPassword"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Current Password</FormLabel>
                                        <FormControl>
                                            <Input type="password" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={passwordForm.control}
                                    name="newPassword"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>New Password</FormLabel>
                                        <FormControl>
                                            <Input type="password" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </CardContent>
                            <CardFooter className="border-t px-6 py-4">
                                <Button type="submit">Change Password</Button>
                            </CardFooter>
                        </form>
                    </Form>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Appearance</CardTitle>
                        <CardDescription>Customize the look and feel of the application.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <Label htmlFor="dark-mode" className="flex flex-col gap-1">
                                <span>Dark Mode</span>
                                <span className="font-normal text-muted-foreground">
                                    Toggle between light and dark themes.
                                </span>
                            </Label>
                            <div className="flex items-center gap-2">
                                <Sun className="h-5 w-5" />
                                <Switch
                                    id="dark-mode"
                                    checked={theme === 'dark'}
                                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                                    />
                                <Moon className="h-5 w-5" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
