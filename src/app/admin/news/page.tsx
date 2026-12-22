'use client';

import { useEffect, useState, useTransition, useCallback } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/hooks/use-app-store';
import { getNews, addNewsAction, updateNewsAction, deleteNewsAction } from '@/lib/actions';
import type { NewsItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, ShieldX, Flame, Pencil, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatNewsDate } from '@/components/NewsCard';

const todayInputValue = () => new Date().toISOString().slice(0, 10);

export default function AdminNewsPage() {
  const { user, isPremium } = useAppStore();
  const { toast } = useToast();
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, startProcessing] = useTransition();
  const [editing, setEditing] = useState<NewsItem | null>(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [date, setDate] = useState(todayInputValue());
  const [imageUrl, setImageUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const loadNews = useCallback(() => {
    getNews()
      .then(setNewsList)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (isPremium) {
      loadNews();
    } else {
      setLoading(false);
    }
  }, [isPremium, loadNews]);

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setBody('');
    setDate(todayInputValue());
    setImageUrl('');
    setSourceUrl('');
  };

  const startEdit = (item: NewsItem) => {
    setEditing(item);
    setTitle(item.title);
    setBody(item.body);
    setDate(item.date.slice(0, 10));
    setImageUrl(item.imageUrl || '');
    setSourceUrl(item.sourceUrl || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const formData = new FormData();
    formData.set('title', title);
    formData.set('body', body);
    formData.set('date', date);
    formData.set('imageUrl', imageUrl);
    formData.set('sourceUrl', sourceUrl);

    startProcessing(async () => {
      const result = editing
        ? await updateNewsAction(editing.id, formData, user.uid)
        : await addNewsAction(formData, user.uid);
      if (result.error) {
        toast({ variant: 'destructive', title: 'Error', description: result.error });
      } else {
        toast({ title: 'Ho gaya!', description: result.success });
        resetForm();
        loadNews();
      }
    });
  };

  const handleDelete = (item: NewsItem) => {
    if (!user) return;
    if (!window.confirm(`"${item.title}" — ye news hata dein?`)) return;
    startProcessing(async () => {
      const result = await deleteNewsAction(item.id, user.uid);
      if (result.error) {
        toast({ variant: 'destructive', title: 'Error', description: result.error });
      } else {
        toast({ title: 'Ho gaya!', description: result.success });
        if (editing?.id === item.id) resetForm();
        loadNews();
      }
    });
  };

  if (loading) {
    return (
      <div className="container py-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!isPremium) {
    return (
      <div className="container py-24 flex justify-center items-center">
        <div className="text-center py-20 px-10 bg-card rounded-lg flex flex-col items-center border border-dashed border-border max-w-2xl">
          <ShieldX className="w-16 h-16 md:w-20 md:h-20 text-destructive mb-6" />
          <h1 className="text-3xl md:text-4xl font-bold font-headline mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-8">
            News sirf admin daal sakta hai. Apne admin number se login karein.
          </p>
          <Button asChild className="rounded-full font-bold">
            <Link href="/login">Login karein</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12 max-w-3xl">
      <h1 className="text-3xl md:text-4xl font-bold font-headline mb-10 text-center flex items-center justify-center gap-2">
        <Flame className="h-8 w-8 text-primary" />
        {editing ? 'News Badlein' : 'Nayi Property News Dalein'}
      </h1>

      <Card className="mb-12">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="news-title">Headline (title)</Label>
              <Input
                id="news-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Jaise: Patta ya namantaran atka hai? Shivir shuru"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="news-body">Poori khabar</Label>
              <Textarea
                id="news-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Khabar ki poori detail yahan likhein..."
                rows={8}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="news-date">Date</Label>
                <Input
                  id="news-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="news-image">Photo link (optional)</Label>
                <Input
                  id="news-image"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="news-source">Source link (optional)</Label>
              <Input
                id="news-source"
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={isProcessing} className="rounded-full font-bold flex-1">
                {isProcessing ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Flame className="mr-2 h-4 w-4" />
                )}
                {editing ? 'Update karein' : 'News Live karein'}
              </Button>
              {editing && (
                <Button type="button" variant="outline" onClick={resetForm} className="rounded-full">
                  <X className="mr-2 h-4 w-4" /> Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <h2 className="text-2xl font-bold font-headline mb-6">Dali hui news ({newsList.length})</h2>
      {newsList.length > 0 ? (
        <div className="space-y-4">
          {newsList.map((item) => (
            <Card key={item.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">
                  <Link href={`/news/${item.id}`} className="hover:text-primary">
                    {item.title}
                  </Link>
                </CardTitle>
                <p className="text-xs text-muted-foreground">{formatNewsDate(item.date)}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{item.body}</p>
                <div className="flex gap-3">
                  <Button variant="outline" size="sm" onClick={() => startEdit(item)} disabled={isProcessing}>
                    <Pencil className="mr-2 h-4 w-4" /> Badlein
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(item)}
                    disabled={isProcessing}
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Hatayein
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-center py-10">
          Abhi koi news nahi dali. Upar form se pehli khabar dalein.
        </p>
      )}
    </div>
  );
}
