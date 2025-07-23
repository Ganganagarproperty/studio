
import type { Metadata, ResolvingMetadata } from 'next';
import { getNotifications } from '@/lib/actions';
import { NotificationsClient } from './_components/NotificationsClient';
import { Suspense } from 'react';
import NotificationsLoading from './loading';

export const dynamic = 'force-dynamic';

export async function generateMetadata(
  {},
  parent: ResolvingMetadata
): Promise<Metadata> {
  const notifications = await getNotifications();
  const latestNotification = notifications[0];
 
  if (!latestNotification) {
    return {
      title: 'Property News & Updates in Sri Ganganagar | Ganganagar Property',
      description: 'Stay updated with the latest property news, real estate trends, and announcements in Sri Ganganagar. Your source for current information from Ganganagar Property.',
    }
  }
 
  const description = latestNotification.description || (latestNotification.type === 'text' ? latestNotification.content : 'Latest real estate update from Ganganagar Property.');

  const previousImages = (await parent).openGraph?.images || []
 
  return {
    title: `Latest News: ${description.substring(0, 50)}... | Ganganagar Property`,
    description: `${description.substring(0, 155)}...`,
    keywords: ['ganganagar property news', 'sri ganganagar real estate updates', 'property trends ganganagar', 'new property announcements', 'ganganagar real estate news'],
    openGraph: {
      title: `Latest News from Ganganagar Property`,
      description: description,
      images: latestNotification.type === 'image' ? [latestNotification.content, ...previousImages] : [...previousImages],
      type: 'article',
      url: `/notifications`,
    },
    twitter: {
      card: 'summary_large_image',
      title: `Latest News from Ganganagar Property`,
      description: description,
      images: latestNotification.type === 'image' ? [latestNotification.content] : undefined,
    },
  }
}


export default async function PropertyNewsPage() {
    const initialNotifications = await getNotifications();

    return (
        <Suspense fallback={<NotificationsLoading />}>
            <NotificationsClient initialNotifications={initialNotifications} />
        </Suspense>
    );
}
