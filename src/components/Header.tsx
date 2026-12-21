
'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { useAppStore } from '@/hooks/use-app-store';
import { LogOut, Heart, Upload, UserCircle, Languages, Menu, Home, List, Map as MapIcon, Bell, ShieldCheck, Rocket, FileText, Flame } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import {
    Sheet,
    SheetContent,
    SheetTrigger,
    SheetClose,
    SheetHeader,
    SheetTitle,
    SheetDescription
} from "@/components/ui/sheet";
import { Logo } from './Logo';
import { useTranslation } from '@/hooks/use-translation';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';

export function Header() {
  const { user, logout, language, setLanguage, isPremium } = useAppStore();
  const { t } = useTranslation();

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  };

  const navLinks = [
    { href: '/', label: t('home') },
    { href: '/listings', label: t('listings') },
    { href: '/notifications', label: t('notifications') },
    { href: '/news', label: 'Hot News' },
    { href: '/map', label: t('map') },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-4">
            <div className="p-2 bg-card rounded-lg border border-primary/30 shadow-lg shadow-primary/20 transition-all duration-300 hover:shadow-primary/40 hover:scale-105 hover:border-primary/50">
                <Logo className="h-9 w-auto" />
            </div>
            <span className="font-bold font-headline text-xl hidden sm:inline-block text-primary">
              Ganganagar Property
            </span>
          </Link>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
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
                    <DropdownMenuItem asChild>
                        <Link href="/requirements">
                            <FileText className="mr-2 h-4 w-4" />
                            <span>Submit Requirement</span>
                        </Link>
                    </DropdownMenuItem>
                    {isPremium && (
                      <>
                        <DropdownMenuItem asChild>
                            <Link href="/new-launch">
                                <Rocket className="mr-2 h-4 w-4" />
                                <span>Add New Launch</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/admin/news">
                                <Flame className="mr-2 h-4 w-4" />
                                <span>Hot News Dalein</span>
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link href="/admin/approval">
                                <ShieldCheck className="mr-2 h-4 w-4" />
                                <span>Approval Queue</span>
                            </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuItem onClick={logout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>{t('logout')}</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild className="rounded-full font-bold">
              <Link href="/login">{t('loginSignUp')}</Link>
            </Button>
          )}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden flex items-center gap-2">
            {user ? (
                <Button variant="outline" asChild className="rounded-full font-semibold">
                    <Link href="/upload">
                        {t('listProperty')}
                    </Link>
                </Button>
            ) : (
                <Button asChild className="rounded-full font-bold">
                  <Link href="/login">{t('loginSignUp')}</Link>
                </Button>
            )}
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu className="h-6 w-6"/>
                        <span className="sr-only">Open menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full max-w-xs sm:max-w-sm flex flex-col p-0">
                    <SheetHeader className="p-6 pb-0">
                        <SheetTitle className="sr-only">Menu</SheetTitle>
                        <SheetDescription className="sr-only">
                            Primary navigation and account options.
                        </SheetDescription>
                    </SheetHeader>
                    <ScrollArea className="flex-grow my-4">
                        <nav className="flex flex-col gap-4 text-lg px-6">
                            <SheetClose asChild>
                                <Link href="/" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><Home/> {t('home')}</Link>
                            </SheetClose>
                            <SheetClose asChild>
                                <Link href="/listings" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><List/> {t('listings')}</Link>
                            </SheetClose>
                             <SheetClose asChild>
                                <Link href="/notifications" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><Bell/> {t('notifications')}</Link>
                            </SheetClose>
                            <SheetClose asChild>
                                <Link href="/map" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><MapIcon/> {t('map')}</Link>
                            </SheetClose>
                            <SheetClose asChild>
                               <Link href="/upload" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><Upload/> {t('listProperty')}</Link>
                            </SheetClose>
                            <SheetClose asChild>
                               <Link href="/favourites" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><Heart/> {t('favourites')}</Link>
                            </SheetClose>
                            <SheetClose asChild>
                               <Link href="/my-properties" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><Logo className="h-4 w-4"/> {t('myProperties')}</Link>
                            </SheetClose>
                            <SheetClose asChild>
                                <Link href="/requirements" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><FileText/> Submit Requirement</Link>
                            </SheetClose>
                            {isPremium && (
                                <>
                                <SheetClose asChild>
                                   <Link href="/new-launch" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><Rocket/> Add New Launch</Link>
                                </SheetClose>
                                 <SheetClose asChild>
                                   <Link href="/admin/approval" className="flex items-center gap-3 p-2 rounded-md hover:bg-muted"><ShieldCheck/> Approval Queue</Link>
                                </SheetClose>
                                </>
                            )}
                        </nav>
                    </ScrollArea>

                    <div className="mt-auto space-y-4 p-6 border-t">
                        <Button variant="ghost" onClick={toggleLanguage} className="w-full justify-start p-2 gap-3 text-lg"><Languages /><span>{language === 'en' ? 'हिन्दी में बदलें' : 'Switch to English'}</span></Button>
                         <Separator />
                         {user ? (
                            <Button variant="ghost" onClick={() => {
                              logout();
                            }} className="w-full justify-start p-2 gap-3 text-lg"><LogOut/>{t('logout')}</Button>
                        ) : (
                            <SheetClose asChild>
                                <Button asChild className="w-full text-lg">
                                    <Link href="/login">{t('loginSignUp')}</Link>
                                </Button>
                            </SheetClose>
                        )}
                    </div>
                </SheetContent>
            </Sheet>
        </div>

      </div>
    </header>
  );
}
