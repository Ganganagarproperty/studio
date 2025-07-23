
import type { Metadata } from 'next';
import { getNotifications } from '@/lib/actions';
import { NotificationsClient } from './_components/NotificationsClient';
import { Suspense } from 'react';
import NotificationsLoading from './loading';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Property News & Updates in Sri Ganganagar | Ganganagar Property',
    description: 'Stay updated with the latest property news, real estate trends, and announcements in Sri Ganganagar. Your source for current information from Ganganagar Property.',
    keywords: ['ganganagar property news', 'sri ganganagar real estate updates', 'property trends ganganagar', 'new property announcements', 'ganganagar real estate news'],
};

export default async function PropertyNewsPage() {
    const initialNotifications = await getNotifications();

    return (
        <Suspense fallback={<NotificationsLoading />}>
            <NotificationsClient initialNotifications={initialNotifications} />
        </Suspense>
    );
}
