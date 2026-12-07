'use client';

import { useRef } from 'react';
import { useInView } from '@/lib/use-in-view';

export function ContactMapFrame({ src }: { src: string }) {
  const container = useRef<HTMLDivElement>(null);
  // Chromium can start loading a lazy iframe while the contact section is streaming.
  const isNearViewport = useInView(container, {
    margin: '400px 0px',
    once: true,
  });

  return (
    <div
      ref={container}
      className="min-h-map border-line bg-surface rounded-panel relative w-full max-w-[730px] min-w-0 border min-[900px]:min-h-90 min-[900px]:flex-1"
    >
      {isNearViewport ? (
        <iframe
          title="Расположение производства на Яндекс Картах"
          src={src}
          allowFullScreen
          className="rounded-panel absolute inset-0 size-full"
        />
      ) : null}
    </div>
  );
}
