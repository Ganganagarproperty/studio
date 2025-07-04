
import Link from 'next/link';
import { Facebook, Twitter, Instagram } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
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
              Your trusted partner in finding the perfect property in Ganganagar.
            </p>
          </div>
          <div className="md:col-span-1">
            <h3 className="font-headline font-bold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-muted-foreground hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/listings" className="text-muted-foreground hover:text-primary transition-colors">Listings</Link></li>
              <li><Link href="/upload" className="text-muted-foreground hover:text-primary transition-colors">List a Property</Link></li>
              <li><Link href="/favourites" className="text-muted-foreground hover:text-primary transition-colors">My Favourites</Link></li>
            </ul>
          </div>
          <div className="md:col-span-1">
            <h3 className="font-headline font-bold text-lg mb-4">Contact Us</h3>
            <ul className="space-y-2 text-muted-foreground">
                <li>Email: contact@gprop.dev</li>
                <li>Phone: +91 94148 76196</li>
                <li>Address: Ganganagar, Rajasthan</li>
            </ul>
          </div>
           <div className="md:col-span-1">
            <h3 className="font-headline font-bold text-lg mb-4">Follow Us</h3>
            <div className="flex space-x-4">
                <Link href="#" className="p-2 bg-secondary rounded-full text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"><Facebook className="h-5 w-5"/></Link>
                <Link href="#" className="p-2 bg-secondary rounded-full text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"><Twitter className="h-5 w-5"/></Link>
                <Link href="#" className="p-2 bg-secondary rounded-full text-muted-foreground hover:bg-primary hover:text-primary-foreground transition-colors"><Instagram className="h-5 w-5"/></Link>
            </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-border/50 text-center text-muted-foreground text-sm">
          © {new Date().getFullYear()} Ganganagar Property. All Rights Reserved. Designed with creativity.
        </div>
      </div>
    </footer>
  );
}
