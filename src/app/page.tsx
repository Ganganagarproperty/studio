
import { HomeClient } from '@/components/HomeClient';
import { getProperties, getRecentNotifications, getNewLaunches, getNews } from '@/lib/actions';
import type { Property, Notification, NewLaunch, NewsItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Ganganagar Property (Black Brokers) | Buy, Sell & Rent in Sri Ganganagar',
  description: 'Sri Ganganagar me apna ghar, plot ya dukaan — sahi daam, sahi jagah. Latest sale/rent listings, hot deals aur new launches. List your property here.',
  alternates: { canonical: '/' },
};

export default async function Home() {
  // Fetch the first page of properties for the homepage sections.
  const { properties, sharedImages } = await getProperties(20); 
  const recentNotifications: Notification[] = await getRecentNotifications(); 
  const newLaunches: NewLaunch[] = await getNewLaunches();
  const latestNews: NewsItem[] = await getNews(3);
  
  return <HomeClient initialProperties={properties} recentNotifications={recentNotifications} initialNewLaunches={newLaunches} latestNews={latestNews} sharedImages={sharedImages} />;
}
