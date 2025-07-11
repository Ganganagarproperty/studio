
import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Providers } from '@/components/Providers';
import { Inter, Playfair_Display, Noto_Sans_Devanagari } from 'next/font/google';
import { BottomNav } from '@/components/BottomNav';

export const metadata: Metadata = {
  title: 'Ganganagar Property',
  description: 'Find your dream property in Ganganagar.',
  icons: {
    icon: {
      url: "/logo.svg",
      type: "image/svg+xml",
    },
    shortcut: { url: "/logo.svg", type: "image/svg+xml" },
    apple: { url: "/logo.svg", type: "image/svg+xml" },
  },
};

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  weight: ['700', '900'],
  variable: '--font-playfair-display',
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-noto-sans-devanagari',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfairDisplay.variable} ${notoSansDevanagari.variable} dark`} suppressHydrationWarning>
      <head />
      <body className="font-body antialiased min-h-screen flex flex-col">
        <Providers>
          <Header />
          <main className="flex-grow pb-24 md:pb-0">{children}</main>
          <Footer />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
