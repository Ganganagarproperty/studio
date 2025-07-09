
'use client';

import { Megaphone } from 'lucide-react';
import Link from 'next/link';
import type { Notification } from '@/lib/types';
import React from 'react';

export const NotificationMarquee = ({ notifications }: { notifications: Notification[] }) => {
  if (!notifications || notifications.length === 0) return null;

  // Use the description, but fall back to content for text-only notifications
  const getNotificationText = (n: Notification) => {
    return n.description || (n.type === 'text' ? n.content : 'New update available.');
  }

  const MarqueeContent = () => (
    <div className="flex items-center flex-shrink-0 px-8 whitespace-nowrap">
      <Megaphone className="h-5 w-5 mr-4 flex-shrink-0" />
      {notifications.map((notification, index) => (
        <React.Fragment key={notification.id}>
          <p className="text-sm font-semibold">{getNotificationText(notification)}</p>
          {index < notifications.length - 1 && (
            <span className="mx-4 text-primary">•</span>
          )}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className="bg-success text-success-foreground">
      <Link href="/notifications" className="w-full h-full">
        <div className="relative flex overflow-x-hidden group py-3">
          <div className="flex animate-marquee group-hover:[animation-play-state:paused]">
            <MarqueeContent />
            <MarqueeContent />
          </div>
        </div>
      </Link>
    </div>
  );
};
