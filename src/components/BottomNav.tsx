'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Flame, KeyRound, Map as MapIcon, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { id: 'sale', href: '/listings?type=sale', label: 'Sale', icon: Tag },
  { id: 'rent', href: '/listings?type=rent', label: 'Rent', icon: KeyRound },
  { id: 'hot', href: '/listings?hotDeal=true', label: 'Hot Deals', icon: Flame },
  { id: 'map', href: '/map', label: 'Map', icon: MapIcon },
];

export function BottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isActive = (item: typeof navItems[0]) => {
    const type = searchParams.get('type');
    const isHotDeal = searchParams.get('hotDeal') === 'true';

    if (item.id === 'map') {
      return pathname === '/map';
    }

    if (pathname !== '/listings') {
      return false;
    }

    // This is the active item if the 'hotDeal' param is set
    if (item.id === 'hot') {
      return isHotDeal;
    }
    
    // If hot deals are being shown, sale/rent should not be shown as active
    if (isHotDeal) {
      return false;
    }

    // This is the active item for 'sale', or if no type is specified (making it the default)
    if (item.id === 'sale') {
      return type === 'sale' || type === null;
    }

    // This is the active item for 'rent'
    if (item.id === 'rent') {
      return type === 'rent';
    }

    return false;
  };

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 p-4">
        <nav className="flex items-center justify-around bg-card/90 backdrop-blur-sm text-card-foreground p-2 rounded-full shadow-lg border border-border/50">
        {navItems.map((item) => (
            <Link
                key={item.id}
                href={item.href}
                className={cn(
                'flex flex-col items-center justify-center gap-1 text-xs font-medium w-16 h-12 rounded-full transition-colors duration-200',
                isActive(item)
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:bg-muted/50'
                )}
            >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
            </Link>
        ))}
        </nav>
    </div>
  );
}
