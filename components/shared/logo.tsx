import { cn } from '@/lib/utils';

export function Logo({
  className,
  showText = true,
  size = 'md',
}: {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const boxClass =
    size === 'lg'
      ? 'size-12 rounded-[16px]'
      : size === 'sm'
        ? 'size-7 rounded-[10px]'
        : 'size-8 rounded-[11px]';
  const svgSize = size === 'lg' ? 24 : size === 'sm' ? 16 : 18;

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'flex items-center justify-center bg-[#141414] text-[#FFFFFF]',
          boxClass,
        )}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Crisp +/- vector mark */}
          <path
            d="M4.5 3.5V7.5M2.5 5.5H6.5M9.5 11.5H13.5M10.5 3.5L5.5 12.5"
            stroke="#FFFFFF"
            strokeWidth="1.65"
            strokeLinecap="round"
          />
        </svg>
      </span>
      {showText ? (
        <span className="type-label-sm tracking-tight text-[#141414]">TractionDiff</span>
      ) : null}
    </span>
  );
}
