import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { CalendarDays, ArrowLeft, ExternalLink, Phone } from 'lucide-react';
import { getNewsItem } from '@/lib/actions';
import { formatNewsDate } from '@/components/NewsCard';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const news = await getNewsItem(id);
  if (!news) {
    return { title: 'News nahi mili | Ganganagar Property' };
  }
  const description = news.body.slice(0, 155).trim();
  return {
    title: `${news.title} | Ganganagar Property News`,
    description,
    alternates: { canonical: `/news/${news.id}` },
    openGraph: {
      title: news.title,
      description,
      url: `https://www.ganganagarproperty.com/news/${news.id}`,
      type: 'article',
      publishedTime: news.date,
      ...(news.imageUrl ? { images: [{ url: news.imageUrl }] } : {}),
    },
  };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const news = await getNewsItem(id);
  if (!news) notFound();

  return (
    <div className="container py-12 max-w-3xl">
      <Link href="/notifications" className="inline-flex items-center gap-1 text-sm font-semibold text-primary mb-6 hover:gap-2 transition-all">
        <ArrowLeft className="h-4 w-4" /> Saari khabrein
      </Link>

      <p className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
        <CalendarDays className="h-4 w-4" />
        {formatNewsDate(news.date)}
      </p>
      <h1 className="text-3xl md:text-4xl font-bold font-headline leading-tight mb-6">{news.title}</h1>

      {news.imageUrl && (
        <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-8">
          <Image src={news.imageUrl} alt={news.title} fill unoptimized className="object-cover" />
        </div>
      )}

      <div className="text-base leading-relaxed whitespace-pre-line text-foreground/90">{news.body}</div>

      {news.sourceUrl && (
        <p className="mt-8 text-sm text-muted-foreground">
          Source:{' '}
          <a
            href={news.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-primary font-semibold hover:underline"
          >
            {news.sourceUrl} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </p>
      )}

      <div className="mt-12 bg-card border border-border rounded-lg p-6 text-center">
        <p className="font-headline font-bold text-lg mb-2">Property ki salah chahiye?</p>
        <p className="text-sm text-muted-foreground mb-4">
          Deepak Aggarwal +91 94148 76196 | Rekha Saxena +91 96948 55999
        </p>
        <Button asChild className="rounded-full font-bold">
          <a href="tel:+919414876196">
            <Phone className="mr-2 h-4 w-4" /> Call karein
          </a>
        </Button>
      </div>
    </div>
  );
}
