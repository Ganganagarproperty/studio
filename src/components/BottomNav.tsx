'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Flame, KeyRound, Map as MapIcon, Tag, Home, Bell } from 'lucide-react';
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
    { id: 'notifications', href: '/notifications', label: t('notifications'), icon: Bell },
    { id: 'map', href: '/map', label: t('map'), icon: MapIcon },
  ];

  const isActive = (href: string) => {
     if (href === '/') {
        return pathname === '/';
    }
    return pathname.startsWith(href);
  };
  
  const isListingsActive = (item: typeof navItems[0]) => {
    const type = searchParams.get('type');
    
    if (pathname !== '/listings') return false;

    switch (item.id) {
        case 'rent':
            return type === 'rent';
        case 'sale':
            return type === 'sale' || type === null;
        default:
            return false;
    }
  };


  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 p-4">
        <nav className="flex items-center justify-around bg-card/90 backdrop-blur-sm text-card-foreground p-2 rounded-full shadow-lg border border-border/50">
        {navItems.map((item) => {
          let active = false;
          if (item.id === 'sale' || item.id === 'rent') {
            active = isListingsActive(item);
          } else {
            active = isActive(item.href);
          }

          return (
            <Link
                key={item.id}
                href={item.href}
                className={cn(
                'flex flex-col items-center justify-center gap-1 text-xs font-medium w-16 h-12 rounded-full transition-colors duration-200',
                active
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:bg-muted/50'
                )}
            >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
            </Link>
          )
        })}
        </nav>
    </div>
  );
}
