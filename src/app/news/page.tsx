import type { Metadata } from 'next';
import { Flame } from 'lucide-react';
import { getNews } from '@/lib/actions';
import { NewsCard } from '@/components/NewsCard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Property Hot News — Sri Ganganagar | Ganganagar Property',
  description:
    'Sri Ganganagar ki taaza property khabrein — patta, namantaran, registry, DLC rate aur colony updates. Roz ki hot news Ganganagar Property (Black Brokers) par.',
  alternates: { canonical: '/news' },
  openGraph: {
    title: 'Property Hot News — Sri Ganganagar',
    description: 'Sri Ganganagar ki taaza property khabrein, roz update.',
    url: 'https://www.ganganagarproperty.com/news',
    type: 'website',
  },
};

export default async function NewsPage() {
  const news = await getNews();

  return (
    <div className="container py-12">
      <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4 text-center flex items-center justify-center gap-2">
        <Flame className="h-8 w-8 text-primary" />
        Property Hot News
      </h1>
      <p className="text-muted-foreground text-center mb-12 max-w-2xl mx-auto">
        Sri Ganganagar ki taaza property khabrein — patta, namantaran, registry aur colony updates.
      </p>

      {news.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {news.map((item) => (
            <NewsCard key={item.id} news={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-lg border border-dashed border-border">
          <p className="text-muted-foreground">Abhi koi news nahi hai. Jald hi taaza khabar yahan milegi.</p>
        </div>
      )}
    </div>
  );
}
