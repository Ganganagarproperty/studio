
'use client';

import { Megaphone } from 'lucide-react';
import Link from 'next/link';
import type { Notification } from '@/lib/types';
import React, { useRef, useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

export const NotificationMarquee = ({ notifications }: { notifications: Notification[] }) => {
  if (!notifications || notifications.length === 0) return null;

  const marqueeRef = useRef<HTMLDivElement>(null);
  const [animationDuration, setAnimationDuration] = useState('30s');

  useEffect(() => {
    if (marqueeRef.current) {
      const contentWidth = marqueeRef.current.scrollWidth;
      const speed = 80; // pixels per second
      const duration = contentWidth / speed;
      setAnimationDuration(`${Math.max(30, duration)}s`); // Ensure a minimum duration
    }
  }, [notifications]);

  // Use the description, but fall back to content for text-only notifications
  const getNotificationText = (n: Notification) => {
    return n.description || (n.type === 'text' ? n.content : 'New update available.');
  };

  const MarqueeContent = React.forwardRef<HTMLDivElement>((props, ref) => (
    <div ref={ref} className="flex items-center flex-shrink-0 px-8 whitespace-nowrap">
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
  ));
  MarqueeContent.displayName = 'MarqueeContent';

  return (
    <div className="bg-success text-success-foreground">
      <Link href="/notifications" className="w-full h-full">
        <div className="relative flex overflow-x-hidden group py-3">
          <div 
            className="flex animate-marquee-dynamic group-hover:[animation-play-state:paused]"
            style={{ '--marquee-duration': animationDuration } as React.CSSProperties}
          >
            <MarqueeContent ref={marqueeRef} />
            <MarqueeContent /> {/* Duplicate for seamless loop */}
          </div>
        </div>
      </Link>
    </div>
  );
};
