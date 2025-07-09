
'use client';

import { Megaphone } from 'lucide-react';
import Link from 'next/link';

export const NotificationMarquee = ({ text }: { text: string }) => {
  if (!text) return null;

  return (
    <div className="bg-primary text-primary-foreground">
      <Link href="/notifications" className="w-full h-full">
        <div className="relative flex overflow-x-hidden group py-3">
          {/* Using two divs for a seamless loop effect */}
          <div className="flex animate-marquee group-hover:[animation-play-state:paused] min-w-full">
            <div className="flex items-center flex-shrink-0 px-8 whitespace-nowrap">
              <Megaphone className="h-5 w-5 mr-3 flex-shrink-0" />
              <p className="text-sm font-semibold">{text}</p>
            </div>
             <div className="flex items-center flex-shrink-0 px-8 whitespace-nowrap">
              <Megaphone className="h-5 w-5 mr-3 flex-shrink-0" />
              <p className="text-sm font-semibold">{text}</p>
            </div>
          </div>
          <div className="absolute top-0 flex animate-marquee2 group-hover:[animation-play-state:paused] min-w-full py-3">
            <div className="flex items-center flex-shrink-0 px-8 whitespace-nowrap">
              <Megaphone className="h-5 w-5 mr-3 flex-shrink-0" />
              <p className="text-sm font-semibold">{text}</p>
            </div>
             <div className="flex items-center flex-shrink-0 px-8 whitespace-nowrap">
              <Megaphone className="h-5 w-5 mr-3 flex-shrink-0" />
              <p className="text-sm font-semibold">{text}</p>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};
