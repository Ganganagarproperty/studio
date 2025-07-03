'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { useAppStore } from '@/hooks/use-app-store';
import { Building2, LogOut, Heart, Upload, UserCircle, Search } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import dynamic from 'next/dynamic';

const LoginDialog = dynamic(() => import('@/components/LoginDialog').then((mod) => mod.LoginDialog), {
  ssr: false,
  loading: () => <Button className="rounded-full font-bold" disabled>Loading...</Button>
});

export function Header() {
  const { user, logout } = useAppStore();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/listings', label: 'Listings' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-20 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Building2 className="h-8 w-8 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline text-xl">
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
           <nav className="flex items-center space-x-2 md:hidden">
             <Link href="/listings" className="p-2 transition-colors hover:text-primary"><Search className="h-5 w-5" /></Link>
             <Link href="/favourites" className="p-2 transition-colors hover:text-primary"><Heart className="h-5 w-5" /></Link>
             <Link href="/upload" className="p-2 transition-colors hover:text-primary"><Upload className="h-5 w-5" /></Link>
           </nav>
           <div className="hidden md:flex items-center space-x-2">
            <Button variant="ghost" asChild>
                <Link href="/favourites">
                    <Heart className="mr-2 h-4 w-4"/>
                    Favourites
                </Link>
            </Button>
            <Button variant="outline" asChild className="rounded-full font-semibold">
                <Link href="/upload">
                    List Property
                </Link>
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
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem disabled>
                       {user.phone || 'Profile'}
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href="/my-properties">
                            <Building2 className="mr-2 h-4 w-4" />
                            <span>My Properties</span>
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={logout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Logout</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <LoginDialog>
              <Button className="rounded-full font-bold">Login / Sign Up</Button>
            </LoginDialog>
          )}
        </div>
      </div>
    </header>
  );
}
