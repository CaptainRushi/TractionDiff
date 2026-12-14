'use client';

import { useEffect, useRef } from 'react';
import { loadHairlineKernel, mountScanbed, SCANBED_TOUR } from '@/lib/hairline/scanbed';

interface HairlineScanbedCanvasProps {
  mode: 'light' | 'dark';
  autoPlay?: boolean;
  onReadoutChange?: (value: string) => void;
}

export function HairlineScanbedCanvas({
  mode,
  autoPlay = true,
  onReadoutChange,
}: HairlineScanbedCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const readoutCallbackRef = useRef(onReadoutChange);

  useEffect(() => {
    readoutCallbackRef.current = onReadoutChange;
  }, [onReadoutChange]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let cancelled = false;
    let disposeFigure: (() => void) | null = null;
    let stopTour: (() => void) | null = null;
    let observer: IntersectionObserver | null = null;

    void loadHairlineKernel()
      .then((HL) => {
        if (cancelled || !stage) return;

        HL.inject(document);
        stage.replaceChildren();
        stage.setAttribute('data-hairline', 'scanbed');
        stage.setAttribute('data-hairline-theme', mode);

        const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, stage);
        const read = {
          _text: 'rest',
          get textContent() {
            return this._text;
          },
          set textContent(next: string) {
            this._text = next;
            readoutCallbackRef.current?.(next);
          },
        };

        const handle = mountScanbed(HL, { stage, svg, read }, 13);
        disposeFigure = handle.destroy;
        readoutCallbackRef.current?.('rest');

        if (autoPlay && typeof IntersectionObserver !== 'undefined') {
          observer = new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              if (visible && !stopTour && !cancelled) {
                stopTour = HL.tour(stage, SCANBED_TOUR).stop;
              } else if (!visible && stopTour) {
                stopTour();
                stopTour = null;
              }
            },
            { threshold: 0.05 },
          );
          observer.observe(stage);
        } else if (autoPlay) {
          stopTour = HL.tour(stage, SCANBED_TOUR).stop;
        }
      })
      .catch(() => {
        // Leave stage cleanly blank if kernel fails to load.
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      stopTour?.();
      disposeFigure?.();
    };
  }, [autoPlay, mode]);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label="Isometric optical scan carriage gliding over a document sheet"
      data-hairline="scanbed"
      data-hairline-theme={mode}
      style={
        mode === 'light'
          ? ({
              '--hairline-plate': '#ffffff',
              '--hairline-hi': '#006eff',
              '--hairline-edge': '#2563eb',
              '--hairline-mid': '#64748b',
              '--hairline-lo': '#cbd5e1',
              '--hairline-stroke': '1.15',
            } as React.CSSProperties)
          : ({
              '--hairline-plate': '#0f172a',
              '--hairline-hi': '#38bdf8',
              '--hairline-edge': '#60a5fa',
              '--hairline-mid': '#475569',
              '--hairline-lo': '#1e293b',
              '--hairline-stroke': '1.15',
            } as React.CSSProperties)
      }
      className="mx-auto aspect-[5/4] w-full max-w-[360px] overflow-hidden [contain:strict]"
    />
  );
}
