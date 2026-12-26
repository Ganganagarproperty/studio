'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import type { Notification } from '@/lib/types';
import React, { useEffect, useState } from 'react';

// News patti (Deepak approved preview, 26 Dec 2026):
// black-gold bar, red LIVE tag, golden shine sweep, aur magnifying
// glass effect — beech wali khabar lens me badi, side wali chhoti.
// Tap/click par wahi khabar khulti hai. Halka rakha hai: sirf CSS
// animation + 4 second me headline badalna, koi heavy library nahi.
export const NotificationMarquee = ({ notifications }: { notifications: Notification[] }) => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const items = (notifications || []).filter(Boolean);
  const count = items.length;

  useEffect(() => {
    if (count <= 1 || paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 4000);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count === 0) return null;

  const headline = (n: Notification) => {
    const text = n.description || (n.type === 'text' ? n.content : 'New update available.');
    return text.split('\n')[0].trim() || 'New update available.';
  };

  const current = items[index % count];
  const prev = items[(index - 1 + count) % count];
  const next = items[(index + 1) % count];

  return (
    <div
      className="relative overflow-hidden bg-neutral-950 text-white border-y-2 border-amber-400"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {/* Golden shine sweep */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="gp-ticker-shine absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-300/25 to-transparent" />
      </div>
      <style>{`
        @keyframes gp-ticker-shine { 0% { transform: translateX(-150%) skewX(-18deg); } 100% { transform: translateX(450%) skewX(-18deg); } }
        .gp-ticker-shine { animation: gp-ticker-shine 3.2s ease-in-out infinite; }
        @keyframes gp-ticker-pop { 0% { transform: scale(.94); opacity:.4; } 100% { transform: scale(1); opacity:1; } }
        .gp-ticker-pop { animation: gp-ticker-pop .45s ease-out; }
        @media (prefers-reduced-motion: reduce) { .gp-ticker-shine, .gp-ticker-pop { animation: none; } }
      `}</style>

      <div className="relative flex items-center gap-2 sm:gap-3 px-2 sm:px-4 py-2.5 max-w-7xl mx-auto">
        {/* LIVE tag */}
        <span className="flex-shrink-0 inline-flex items-center gap-1 rounded-md bg-red-600 px-2 py-1 text-[11px] sm:text-xs font-extrabold tracking-wide">
          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
          LIVE
        </span>

        {/* Side headline (chhoti, sirf bade screen par) */}
        {count > 1 && (
          <span className="hidden lg:block flex-1 min-w-0 truncate text-xs text-neutral-400 text-right">
            {headline(prev)}
          </span>
        )}

        {/* Magnifying glass lens — beech me badi khabar */}
        <Link
          key={current.id + index}
          href={`/news/${current.id}`}
          aria-label={headline(current)}
          className="gp-ticker-pop group relative flex-[2] min-w-0 mx-auto max-w-xl rounded-full bg-amber-50 text-neutral-900 ring-4 ring-amber-400 shadow-[0_0_18px_rgba(251,191,36,.55)] px-4 sm:px-6 py-2 flex items-center gap-2"
        >
          <Search className="h-5 w-5 flex-shrink-0 text-amber-600" />
          <span className="truncate text-sm sm:text-base font-extrabold leading-snug group-hover:underline">
            {headline(current)}
          </span>
          {/* Lens handle */}
          <span aria-hidden className="absolute -bottom-2 -right-1 h-4 w-1.5 rotate-[-40deg] rounded bg-amber-400" />
        </Link>

        {count > 1 && (
          <span className="hidden lg:block flex-1 min-w-0 truncate text-xs text-neutral-400">
            {headline(next)}
          </span>
        )}
      </div>
    </div>
  );
};
