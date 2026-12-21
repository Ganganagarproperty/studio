import type { Metadata } from 'next';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Providers } from '@/components/Providers';
import { Inter, Playfair_Display, Noto_Sans_Devanagari } from 'next/font/google';
import { BottomNav } from '@/components/BottomNav';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.ganganagarproperty.com'),
  title: {
    default: 'Ganganagar Property (Black Brokers) | Buy, Sell & Rent Property in Sri Ganganagar',
    template: '%s | Ganganagar Property (Black Brokers)',
  },
  description: 'Sri Ganganagar me ghar, plot, dukaan aur flat kharidein, bechein ya kiraye par lein. Ganganagar Property (Black Brokers) — sahi daam, sahi jagah. Deepak Aggarwal +91 94148 76196, Rekha Saxena +91 96948 55999.',
  keywords: ['property in Sri Ganganagar','Sri Ganganagar property','Ganganagar Property','Black Brokers','plot in Sri Ganganagar','house for sale in Sri Ganganagar','property dealer Sri Ganganagar','Ridhi Sidhi plots','flat for rent Sri Ganganagar','shop for sale Sri Ganganagar'],
  alternates: { canonical: '/' },
  icons: { icon: '/logo.svg' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.ganganagarproperty.com',
    siteName: 'Ganganagar Property (Black Brokers)',
    title: 'Ganganagar Property (Black Brokers) | Property in Sri Ganganagar',
    description: 'Sri Ganganagar me apna ghar, plot ya dukaan — sahi daam, sahi jagah. Buy, Sell & Rent.',
    images: [{ url: '/deepak-aggarwal.jpg', alt: 'Ganganagar Property (Black Brokers), Sri Ganganagar' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ganganagar Property (Black Brokers) | Property in Sri Ganganagar',
    description: 'Sri Ganganagar me apna ghar, plot ya dukaan — sahi daam, sahi jagah.',
    images: ['/deepak-aggarwal.jpg'],
  },
  robots: { index: true, follow: true },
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
      <head>
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
      </head>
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
