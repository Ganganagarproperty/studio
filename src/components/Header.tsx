'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { useAppStore } from '@/hooks/use-app-store';
import { LogOut, Heart, Upload, UserCircle, Search, Languages } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import dynamic from 'next/dynamic';
import { Logo } from './Logo';
import { useTranslation } from '@/hooks/use-translation';

const LoginDialog = dynamic(() => import('@/components/LoginDialog').then((mod) => mod.LoginDialog), {
  ssr: false,
  loading: () => <Button className="rounded-full font-bold" disabled>Loading...</Button>
});

export function Header() {
  const { user, logout, language, setLanguage } = useAppStore();
  const { t } = useTranslation();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const navLinks = [
    { href: '/', label: t('home') },
    { href: '/listings', label: t('listings') },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-10 w-auto" />
            <span className="font-bold font-headline text-xl">
              Ganganagar Property
            </span>
          </Link>
          <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
            {navLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-2">
           <nav className="flex items-center space-x-1 md:hidden">
             <Button asChild variant="ghost" size="icon"><Link href="/listings"><Search className="h-5 w-5" /></Link></Button>
             <Button asChild variant="ghost" size="icon"><Link href="/favourites"><Heart className="h-5 w-5" /></Link></Button>
             <Button asChild variant="ghost" size="icon"><Link href="/upload"><Upload className="h-5 w-5" /></Link></Button>
             <Button variant="ghost" size="icon" onClick={toggleLanguage}><Languages className="h-5 w-5"/></Button>
           </nav>
           <div className="hidden md:flex items-center space-x-2">
            <Button variant="ghost" asChild>
                <Link href="/favourites">
                    <Heart className="mr-2 h-4 w-4"/>
                    {t('favourites')}
                </Link>
            </Button>
            <Button variant="outline" asChild className="rounded-full font-semibold">
                <Link href="/upload">
                    {t('listProperty')}
                </Link>
            </Button>
            <Button variant="ghost" onClick={toggleLanguage} size="icon">
                <Languages className="h-5 w-5" />
                <span className="sr-only">Change Language</span>
            </Button>
           </div>
          {user ? (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="icon" className="rounded-full">
                        <UserCircle className="h-6 w-6" />
                        <span className="sr-only">Toggle user menu</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>{t('myAccount')}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem disabled>
                       {user.phone || t('profile')}
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href="/my-properties">
                            <Logo className="mr-2 h-4 w-4" />
                            <span>{t('myProperties')}</span>
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={logout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>{t('logout')}</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LoginDialog>
              <Button className="rounded-full font-bold">{t('loginSignUp')}</Button>
            </LoginDialog>
          )}
        </div>
      </div>
    </header>
  );
}
