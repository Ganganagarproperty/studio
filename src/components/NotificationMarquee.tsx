'use client';

import { Megaphone } from 'lucide-react';
import Link from 'next/link';

export const NotificationMarquee = ({ text }: { text: string }) => {
  if (!text) return null;

  const MarqueeContent = () => (
    <div className="flex items-center flex-shrink-0 px-8 whitespace-nowrap">
      <Megaphone className="h-5 w-5 mr-3 flex-shrink-0" />
      <p className="text-sm font-semibold">{text}</p>
    </div>
  );

  return (
    <div className="bg-success text-success-foreground">
      <Link href="/notifications" className="w-full h-full">
        <div className="relative flex overflow-x-hidden group py-3">
          {/* Duplicating content for a seamless scroll effect */}
          <div className="flex animate-marquee group-hover:[animation-play-state:paused]">
            <MarqueeContent />
            <MarqueeContent />
          </div>
        </div>
      </Link>
    </div>
  );
};
