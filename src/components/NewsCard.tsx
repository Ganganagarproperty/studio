import Link from 'next/link';
import Image from 'next/image';
import { CalendarDays, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { NewsItem } from '@/lib/types';

export function formatNewsDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function NewsCard({ news }: { news: NewsItem }) {
  return (
    <Card className="flex flex-col overflow-hidden h-full hover:shadow-lg transition-shadow">
      {news.imageUrl && (
        <Link href={`/news/${news.id}`} className="relative block w-full aspect-video">
          <Image
            src={news.imageUrl}
            alt={news.title}
            fill
            unoptimized
            className="object-cover"
          />
        </Link>
      )}
      <CardContent className="flex flex-col flex-grow p-5">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
          <CalendarDays className="h-3.5 w-3.5" />
          {formatNewsDate(news.date)}
        </p>
        <Link href={`/news/${news.id}`}>
          <h3 className="font-headline font-bold text-lg leading-snug hover:text-primary transition-colors">
            {news.title}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground mt-2 line-clamp-3 flex-grow">{news.body}</p>
        <Link
          href={`/news/${news.id}`}
          className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all"
        >
          Poori khabar padhein <ArrowRight className="h-4 w-4" />
        </Link>
      </CardContent>
    </Card>
  );
}
