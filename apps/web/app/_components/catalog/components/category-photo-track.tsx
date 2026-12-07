import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type Ref,
} from 'react';
import { cn } from '@workspace/ui/lib/utils';
import type { Category } from '../../../_lib/catalog/catalog-schema';
import { CatalogImage } from './catalog-image';
import type { PhotoDirection, PhotoTrackNavigation } from './photo-navigation';

const slideOffsets = [-1, 0, 1];
const dragSlop = 8;
const slideTiming = 'cubic-bezier(0.22, 0.8, 0.35, 1)';

type PhotoTrackProps = Pick<Category, 'images' | 'title'> & {
  index: number;
  view: 'card' | 'fullscreen';
  loadAdjacent?: boolean;
  onStep: PhotoTrackNavigation['step'];
  ref: Ref<PhotoTrackNavigation>;
};

export function CategoryPhotoTrack({
  images,
  title,
  index,
  view,
  loadAdjacent = false,
  onStep,
  ref,
}: PhotoTrackProps) {
  const stage = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const animating = useRef(false);
  const currentOffset = useRef(0);
  const cleanupAnimation = useRef<(() => void) | null>(null);
  const start = useRef<{ x: number; y: number; dragging: boolean } | null>(
    null
  );
  const suppressClick = useRef(false);
  const fullscreen = view === 'fullscreen';

  function resetTrack() {
    cleanupAnimation.current?.();
    cleanupAnimation.current = null;
    animating.current = false;
    currentOffset.current = 0;
    const node = track.current;
    if (node !== null) {
      node.style.transition = 'none';
      node.style.transform = 'translate3d(0, 0, 0)';
    }
  }

  useLayoutEffect(() => {
    resetTrack();
    return resetTrack;
  }, [index]);

  function settle(direction: PhotoDirection | 0, width: number) {
    cleanupAnimation.current?.();
    cleanupAnimation.current = null;
    const node = track.current;
    const targetX = -direction * width;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (node === null || reduceMotion || currentOffset.current === targetX) {
      animating.current = false;
      currentOffset.current = targetX;
      if (node !== null) {
        node.style.transition = 'none';
        node.style.transform = `translate3d(${String(targetX)}px, 0, 0)`;
      }
      if (direction !== 0) onStep(direction);
      return;
    }

    const durationMs = direction === 0 ? 280 : 420;
    animating.current = true;
    currentOffset.current = targetX;
    // Ensure starting position is committed before enabling transform transition.
    node.getBoundingClientRect();
    node.style.transition = `transform ${String(durationMs)}ms ${slideTiming}`;
    node.style.transform = `translate3d(${String(targetX)}px, 0, 0)`;

    let done = false;
    let timer = 0;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      node.removeEventListener('transitionend', onTransitionEnd);
      cleanupAnimation.current = null;
      animating.current = false;
      if (direction !== 0) onStep(direction);
    };

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.target === node && event.propertyName === 'transform') {
        finish();
      }
    };

    node.addEventListener('transitionend', onTransitionEnd);
    timer = window.setTimeout(finish, durationMs + 50);
    cleanupAnimation.current = () => {
      done = true;
      window.clearTimeout(timer);
      node.removeEventListener('transitionend', onTransitionEnd);
    };
  }

  useImperativeHandle(ref, () => ({
    step(direction) {
      const width = stage.current?.clientWidth ?? 0;
      if (width > 0 && !animating.current && start.current?.dragging !== true) {
        settle(direction, width);
      }
    },
  }));

  function cancelDrag() {
    const dragging = start.current?.dragging === true;
    start.current = null;
    if (dragging) settle(0, 0);
  }

  function startDrag(event: PointerEvent<HTMLSpanElement>) {
    const isMoving = animating.current;
    suppressClick.current = isMoving;
    if (
      images.length < 2 ||
      event.pointerType !== 'touch' ||
      !event.isPrimary ||
      isMoving
    ) {
      cancelDrag();
      return;
    }

    start.current = { x: event.clientX, y: event.clientY, dragging: false };
  }

  function moveDrag(event: PointerEvent<HTMLSpanElement>) {
    const gesture = start.current;
    if (gesture === null || event.pointerType !== 'touch' || !event.isPrimary)
      return;

    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < dragSlop) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        start.current = null;
        return;
      }
      gesture.dragging = true;
      suppressClick.current = true;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const width = event.currentTarget.clientWidth;
    const clamped = Math.max(-width, Math.min(width, dx));
    currentOffset.current = clamped;
    if (track.current !== null) {
      track.current.style.transition = 'none';
      track.current.style.transform = `translate3d(${String(clamped)}px, 0, 0)`;
    }
  }

  function endDrag(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;

    const gesture = start.current;
    start.current = null;
    if (gesture?.dragging !== true) return;

    const width = event.currentTarget.clientWidth;
    const displacement = event.clientX - gesture.x;
    const direction =
      Math.abs(displacement) >= Math.min(56, width / 5)
        ? displacement < 0
          ? 1
          : -1
        : 0;
    settle(direction, width);
  }

  const offsets =
    images.length > 1 && (fullscreen || loadAdjacent) ? slideOffsets : [0];

  return (
    <span
      ref={stage}
      className={cn(
        'touch-pan-y touch-pinch-zoom overflow-hidden',
        fullscreen ? 'pointer-events-none relative min-h-0' : 'absolute inset-0'
      )}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={cancelDrag}
      onClickCapture={(event) => {
        if (suppressClick.current && event.detail > 0) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      <span ref={track} className="absolute inset-0">
        {offsets.map((offset) => {
          const image = images.at(
            (index + offset + images.length) % images.length
          );
          if (image === undefined) return null;
          const alt = image.alt?.trim() ?? '';
          const fallbackAlt = title.toLowerCase().includes('полиуретан')
            ? `${title}, фото ${String(index + 1)}`
            : `${title} из полиуретана, фото ${String(index + 1)}`;

          return (
            <span
              key={offset}
              aria-hidden={offset !== 0 ? true : undefined}
              className={cn(
                'absolute inset-0',
                fullscreen && 'flex items-center justify-center',
                offset < 0 && '-translate-x-full',
                offset > 0 && 'translate-x-full'
              )}
            >
              <CatalogImage
                image={image}
                alt={offset === 0 ? (alt !== '' ? alt : fallbackAlt) : ''}
                width={fullscreen ? (image.width ?? 1200) : undefined}
                height={fullscreen ? (image.height ?? 900) : undefined}
                fill={!fullscreen}
                sizes={
                  fullscreen
                    ? undefined
                    : '(max-width: 700px) calc(100vw - 36px), (max-width: 900px) calc((100vw - 48px) * 0.5225), calc(min(100vw - 96px, 1320px) * 0.506)'
                }
                unoptimized={fullscreen}
                draggable={false}
                className={cn(
                  fullscreen
                    ? 'h-auto max-h-full w-auto max-w-full cursor-default'
                    : 'object-contain',
                  fullscreen && offset === 0 && 'pointer-events-auto'
                )}
              />
            </span>
          );
        })}
      </span>
    </span>
  );
}
