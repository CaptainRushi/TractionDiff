'use client';

import Link from 'next/link';
import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { SYMMETRY_EASE_EXPO } from '@/lib/design/tokens';
import { cn } from '@/lib/utils';

export function SymClipLine({
  children,
  delay = 0,
  duration = 1.1,
  immediate = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const boxRef = useRef<HTMLSpanElement>(null);
  // Observe the static, un-transformed outer clip container so translate3d(0, 108%, 0) never hides it from IntersectionObserver.
  const inView = useInView(boxRef, { once: true, amount: 'some' });
  const visible = immediate || inView;

  if (reduceMotion) {
    return <span className={cn('block', className)}>{children}</span>;
  }

  return (
    <span ref={boxRef} className="sym-clip-box block">
      <motion.span
        className={cn('block will-change-transform', className)}
        initial={{ transform: 'translate3d(0, 108%, 0)' }}
        animate={visible ? { transform: 'translate3d(0, 0, 0)' } : { transform: 'translate3d(0, 108%, 0)' }}
        transition={{ duration, delay, ease: SYMMETRY_EASE_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function SymFadeUp({
  children,
  delay = 0,
  duration = 0.9,
  distance = 16,
  immediate = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  distance?: number;
  immediate?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapperRef, { once: true, amount: 'some' });
  const visible = immediate || inView;

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={wrapperRef} className={className}>
      <motion.div
        className="will-change-transform"
        initial={{ opacity: 0.004, transform: `translate3d(0, ${distance}px, 0)` }}
        animate={
          visible
            ? { opacity: 1, transform: 'translate3d(0, 0, 0)' }
            : { opacity: 0.004, transform: `translate3d(0, ${distance}px, 0)` }
        }
        transition={{ duration, delay, ease: SYMMETRY_EASE_EXPO }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function SymWashButton({
  children,
  washClassName = 'bg-white/15',
  className,
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { washClassName?: string }) {
  return (
    <button type={type} {...props} className={cn('sym-wash-btn', className)}>
      <span aria-hidden="true" className={cn('sym-wash-layer', washClassName)} />
      <span className="sym-wash-label inline-flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

export function SymWashLink({
  href,
  children,
  washClassName = 'bg-white/15',
  className,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; washClassName?: string }) {
  return (
    <Link href={href} {...props} className={cn('sym-wash-btn', className)}>
      <span aria-hidden="true" className={cn('sym-wash-layer', washClassName)} />
      <span className="sym-wash-label inline-flex items-center justify-center gap-2">{children}</span>
    </Link>
  );
}
