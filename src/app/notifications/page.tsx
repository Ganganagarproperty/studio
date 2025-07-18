
'use client';

import { useEffect, useState, useTransition } from 'react';
import type { Notification } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { Bell, Share2, Edit, Trash2, Loader2 } from 'lucide-react';
import { useTranslation } from '@/hooks/use-translation';
import { Skeleton } from '@/components/ui/skeleton';
import { deleteNotificationAction, editNotificationAction, getNotifications } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/hooks/use-app-store';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { UploadNotificationForm } from '@/components/UploadNotificationForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Property News & Updates in Sri Ganganagar | Ganganagar Property',
    description: 'Stay updated with the latest property news, real estate trends, and announcements in Sri Ganganagar. Your source for current information from Ganganagar Property.',
    keywords: ['ganganagar property news', 'sri ganganagar real estate updates', 'property trends ganganagar', 'new property announcements', 'ganganagar real estate news'],
};


const NotificationsSkeleton = () => (
    <div className="container py-12">
        <Skeleton className="h-10 w-80 mx-auto mb-12" />
        <div className="max-w-3xl mx-auto space-y-8">
            {[...Array(3)].map((_, i) => (
                <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-4 w-1/4" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-32 w-full" />
                         <Skeleton className="h-6 w-full" />
                         <Skeleton className="h-6 w-3/4" />
                    </CardContent>
                </Card>
            ))}
        </div>
    </div>
);


export default function PropertyNewsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);
    const { t } = useTranslation();
    const { toast } = useToast();
    const { user, isPremium } = useAppStore();

    const [notificationToDelete, setNotificationToDelete] = useState<string | null>(null);
    const [notificationToEdit, setNotificationToEdit] = useState<Notification | null>(null);
    const [editedContent, setEditedContent] = useState('');
    const [isDeleting, startDeleting] = useTransition();
    const [isEditing, startEditing] = useTransition();

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const fetchedNotifications = await getNotifications();
            setNotifications(fetchedNotifications);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not load news feed.'});
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchNotifications();
    }, [toast]);
    
    useEffect(() => {
        if (notificationToEdit) {
            setEditedContent(notificationToEdit.description || '');
        }
    }, [notificationToEdit]);

    const handleShare = async (notification: Notification) => {
        const shareData = {
            title: 'Ganganagar Property News',
            text: notification.description || 'Check out this update!',
            url: window.location.href,
        };

        try {
            if (!navigator.share) {
                throw new Error("Web Share API not supported.");
            }
            await navigator.share(shareData);
        } catch (err: any) {
             if (err.name === 'AbortError') return;

            try {
                await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`);
                toast({
                    title: "Link Copied",
                    description: "Sharing isn't available, so the link was copied to your clipboard.",
                });
            } catch (copyError) {
                console.error('Failed to both share and copy:', err, copyError);
                toast({
                    variant: 'destructive',
                    title: 'Could not share or copy',
                    description: 'There was an error trying to share this news.',
                });
            }
        }
    };
    
    const handleDelete = async () => {
        if (!notificationToDelete || !user) return;

        startDeleting(async () => {
            const result = await deleteNotificationAction(notificationToDelete, user.uid);
            if (result.error) {
                toast({ variant: 'destructive', title: 'Error', description: result.error });
            } else {
                toast({ title: 'Success', description: result.success });
                setNotifications(prev => prev.filter(n => n.id !== notificationToDelete));
            }
            setNotificationToDelete(null);
        });
    };
    
    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!notificationToEdit || !user || !editedContent) return;

        startEditing(async () => {
            const result = await editNotificationAction(notificationToEdit.id, editedContent, user.uid);
            
            if (result.error || !result.notification) {
                toast({ variant: 'destructive', title: 'Error', description: result.error });
            } else {
                toast({ title: 'Success', description: result.success });
                setNotifications(prev => prev.map(n => n.id === result.notification!.id ? result.notification! : n));
                setNotificationToEdit(null);
            }
        });
    };

    if (loading) {
        return <NotificationsSkeleton />;
    }

    return (
        <div className="container py-12">
            <h1 className="text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
                <span className="text-primary">{t('notifications')}</span>
            </h1>

            {isPremium && (
                <div className="max-w-3xl mx-auto mb-12">
                    <UploadNotificationForm onUploadSuccess={fetchNotifications} />
                </div>
            )}

            <div className="max-w-3xl mx-auto space-y-8">
                {notifications.length > 0 ? (
                    notifications.map(notification => (
                        <Card key={notification.id} className="overflow-hidden">
                             <CardHeader className="flex-row items-start justify-between p-4 sm:p-6">
                                <p className="text-xs sm:text-sm text-muted-foreground pt-2">
                                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                </p>
                                <div className="flex items-center -mr-2">
                                    {isPremium && (
                                        <>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => setNotificationToEdit(notification)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => setNotificationToDelete(notification.id)}>
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </>
                                    )}
                                    <Button variant="ghost" size="icon" className="h-8 w-8 sm:h-9 sm:w-9" onClick={() => handleShare(notification)}>
                                        <Share2 className="h-4 w-4 sm:h-5 sm:w-5" />
                                        <span className="sr-only">Share</span>
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-0 p-4 sm:p-6">
                                {notification.type === 'image' && notification.content && (
                                    <div className="relative aspect-video w-full">
                                        <Image src={notification.content} alt={notification.description || 'Notification Image'} fill className="object-contain rounded-md border" sizes="(max-width: 768px) 100vw, 650px"/>
                                    </div>
                                )}
                                {notification.type === 'video' && notification.content && (
                                    <video src={notification.content} controls className="w-full rounded-md border" />
                                )}
                                {notification.type === 'audio' && notification.content && (
                                    <audio src={notification.content} controls className="w-full" />
                                )}
                                <p className="text-base leading-relaxed whitespace-pre-wrap">
                                    {notification.type === 'text' ? notification.content : notification.description}
                                </p>
                            </CardContent>
                        </Card>
                    ))
                ) : (
                    <div className="text-center py-20 bg-card rounded-lg flex flex-col items-center border border-dashed border-border">
                        <Bell className="w-16 h-16 md:w-20 md:h-20 text-muted-foreground/30 mb-6" />
                        <h2 className="text-2xl md:text-3xl font-headline font-bold mb-2">{t('noNotifications')}</h2>
                        <p className="text-muted-foreground mb-6 max-w-sm">{t('noNotificationsDesc')}</p>
                    </div>
                )}
            </div>

            <AlertDialog open={!!notificationToDelete} onOpenChange={(isOpen) => !isOpen && setNotificationToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <Trash2 className="text-destructive" /> Delete News Item
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Are you sure you want to delete this news item? This action cannot be undone.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
                        {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {isDeleting ? 'Deleting...' : 'Yes, delete'}
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={!!notificationToEdit} onOpenChange={(isOpen) => !isOpen && setNotificationToEdit(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit News Item</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="grid gap-4 py-4">
                        <div className="grid gap-2">
                             <Label htmlFor="news-content">Content</Label>
                             <Textarea
                                id="news-content"
                                value={editedContent}
                                onChange={(e) => setEditedContent(e.target.value)}
                                required
                                className="min-h-[150px]"
                            />
                        </div>
                        <DialogFooter className="mt-4">
                             <DialogClose asChild>
                                <Button type="button" variant="secondary">Cancel</Button>
                            </DialogClose>
                            <Button type="submit" disabled={isEditing || !editedContent.trim()}>
                                {isEditing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isEditing ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
