'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Flame, KeyRound, Map as MapIcon, Tag, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/hooks/use-translation';

export function BottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  
  const navItems = [
    { id: 'home', href: '/', label: t('home'), icon: Home },
    { id: 'sale', href: '/listings?type=sale', label: t('sale'), icon: Tag },
    { id: 'rent', href: '/listings?type=rent', label: t('rent'), icon: KeyRound },
    { id: 'hot', href: '/listings?hotDeal=true', label: t('hotDeals'), icon: Flame },
    { id: 'map', href: '/map', label: t('map'), icon: MapIcon },
  ];

  const isActive = (item: typeof navItems[0]) => {
    const type = searchParams.get('type');
    const isHotDeal = searchParams.get('hotDeal') === 'true';

    if (item.id === 'home') {
        return pathname === '/';
    }

    if (item.id === 'map') {
        return pathname === '/map';
    }

    // All other buttons are only active on the listings page
    if (pathname !== '/listings') {
        return false;
    }

    // The logic is now mutually exclusive based on the item's ID
    switch (item.id) {
        case 'hot':
            return isHotDeal;
        case 'rent':
            // 'rent' is only active if 'hot deals' is not selected
            return !isHotDeal && type === 'rent';
        case 'sale':
            // 'sale' is active if 'hot deals' is not selected, AND type is either 'sale' or not specified (making it the default)
            return !isHotDeal && (type === 'sale' || type === null);
        default:
            return false;
    }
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
