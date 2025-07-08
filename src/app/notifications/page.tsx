import { adminDb } from '@/lib/firebase-admin';
import type { Notification } from '@/lib/types';
import type { Timestamp } from 'firebase-admin/firestore';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { Text, Bell } from 'lucide-react';
import { getTranslations } from 'next-intl/server';


async function getNotifications() {
  if (!adminDb) {
    return [];
  }
  try {
    const notificationsSnapshot = await adminDb.collection('notifications').orderBy('createdAt', 'desc').get();
    
    const notifications = notificationsSnapshot.docs.map(doc => {
      const data = doc.data();
      const createdAt = (data.createdAt as Timestamp)?.toDate().toISOString() || new Date(0).toISOString();
      return { id: doc.id, ...data, createdAt } as Notification;
    });
    
    return notifications;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return [];
  }
}

export default async function NotificationsPage() {
    const notifications = await getNotifications();
    const t = await getTranslations();

    return (
        <div className="container py-12">
            <h1 className="text-3xl md:text-4xl font-bold font-headline mb-12 relative text-center after:content-[''] after:absolute after:w-16 md:after:w-24 after:h-0.5 after:bg-primary after:left-1/2 after:-translate-x-1/2 after:bottom-[-1rem]">
                <span className="text-primary">{t('notifications')}</span>
            </h1>

            <div className="max-w-3xl mx-auto space-y-8">
                {notifications.length > 0 ? (
                    notifications.map(notification => (
                        <Card key={notification.id} className="overflow-hidden">
                            <CardHeader>
                                <p className="text-sm text-muted-foreground">
                                    {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {notification.type === 'image' && (
                                    <div className="relative aspect-video w-full">
                                        <Image src={notification.content} alt={notification.description || 'Notification Image'} fill className="object-contain rounded-md border" />
                                    </div>
                                )}
                                {notification.type === 'video' && (
                                    <video src={notification.content} controls className="w-full rounded-md border" />
                                )}
                                {notification.type === 'audio' && (
                                    <audio src={notification.content} controls className="w-full" />
                                )}
                                <p className="text-base leading-relaxed">
                                    {notification.description || notification.content}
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
        </div>
    );
}
