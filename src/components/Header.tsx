'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { useAppStore } from '@/hooks/use-app-store';
import { LoginDialog } from './LoginDialog';
import { Home, LogOut, Heart, Upload, UserCircle } from 'lucide-react';

export function Header() {
  const { user, logout } = useAppStore();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/#for-sale', label: 'For Sale' },
    { href: '/#for-rent', label: 'For Rent' },
    { href: '/favourites', label: 'Favourites', icon: <Heart className="md:hidden h-5 w-5" /> },
    { href: '/upload', label: 'Upload Property', icon: <Upload className="md:hidden h-5 w-5" /> },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Home className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline text-lg">
              Ganganagar Homes Hub
            </span>
          </Link>
          <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
            {navLinks.slice(0, 3).map(link => (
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
            <Button variant="outline" asChild>
                <Link href="/upload">
                    <Upload className="mr-2 h-4 w-4"/>
                    Upload
                </Link>
            </Button>
           </div>
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <UserCircle className="h-6 w-6 text-muted-foreground" />
                <span className="text-sm font-medium hidden sm:block">{user.phone}</span>
              </div>
              <Button onClick={logout} size="sm" variant="ghost">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          ) : (
            <LoginDialog>
              <Button>Login</Button>
            </LoginDialog>
          )}
        </div>
      </div>
    </header>
  );
}
