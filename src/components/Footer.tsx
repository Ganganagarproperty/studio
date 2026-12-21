
'use client';

import Link from 'next/link';
import { Facebook, Instagram, Phone, Mail, MapPin } from 'lucide-react';
import { Logo } from './Logo';
import { useTranslation } from '@/hooks/use-translation';

export function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="py-12 bg-card border-t border-t-border/50">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <Logo className="h-10 w-auto" />
              <span className="font-headline font-bold text-xl">
                Ganganagar Property
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              {t('tagline')}
            </p>
          </div>
          <div className="md:col-span-1">
            <h3 className="font-headline font-bold text-lg mb-4">{t('quickLinks')}</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-muted-foreground hover:text-primary transition-colors">{t('home')}</Link></li>
              <li><Link href="/listings" className="text-muted-foreground hover:text-primary transition-colors">{t('listings')}</Link></li>
              <li><Link href="/notifications" className="text-muted-foreground hover:text-primary transition-colors">{t('notifications')}</Link></li>
              <li><Link href="/map" className="text-muted-foreground hover:text-primary transition-colors">{t('map')}</Link></li>
              <li><Link href="/upload" className="text-muted-foreground hover:text-primary transition-colors">{t('upload')}</Link></li>
              <li><Link href="/favourites" className="text-muted-foreground hover:text-primary transition-colors">{t('favourites')}</Link></li>
              <li><Link href="/terms-and-conditions" className="text-muted-foreground hover:text-primary transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>
          <div className="md:col-span-1">
            <h3 className="font-headline font-bold text-lg mb-4">{t('contactUs')}</h3>
            <ul className="space-y-3 text-muted-foreground text-sm">
                <li className="flex items-start gap-2"><Phone className="h-4 w-4 mt-0.5 shrink-0" /><span>Deepak Aggarwal: <a href="tel:+919414876196" className="hover:text-primary transition-colors">+91 94148 76196</a><br />Rekha Saxena: <a href="tel:+919694855999" className="hover:text-primary transition-colors">+91 96948 55999</a></span></li>
                <li className="flex items-start gap-2"><Mail className="h-4 w-4 mt-0.5 shrink-0" /><a href="mailto:propertyganganagar@gmail.com" className="hover:text-primary transition-colors">propertyganganagar@gmail.com</a></li>
                <li className="flex items-start gap-2"><MapPin className="h-4 w-4 mt-0.5 shrink-0" /><span>{t('contactAddress')}</span></li>
            </ul>
          </div>
           <div className="md:col-span-1">
            <h3 className="font-headline font-bold text-lg mb-4">{t('followUs')}</h3>
            <div className="flex space-x-4">
                <a href="https://www.facebook.com/100069512683881" target="_blank" rel="noopener noreferrer" aria-label="Ganganagar Property on Facebook" className="p-2 bg-secondary rounded-full text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"><Facebook className="h-5 w-5"/></a>
                <a href="https://www.instagram.com/ganganagarproperty777/" target="_blank" rel="noopener noreferrer" aria-label="Ganganagar Property on Instagram" className="p-2 bg-secondary rounded-full text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"><Instagram className="h-5 w-5"/></a>
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-border/50 text-center text-muted-foreground text-sm">
          {t('copyright').replace('{year}', year.toString())}
        </div>
      </div>
    </footer>
  );
}
