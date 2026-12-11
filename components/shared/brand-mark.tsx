import { cn } from 'cn';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 20"
      fill="none"
      aria-hidden="true"
      className={cn('h-5 w-9 shrink-0 text-current', className)}
    >
      <path
        d="M2 3.5C2 2.67157 2.67157 2 3.5 2H17.5C18.3284 2 19 2.67157 19 3.5V6.5C19 7.32843 18.3284 8 17.5 8H13V16.5C13 17.3284 12.3284 18 11.5 18H8.5C7.67157 18 7 17.3284 7 16.5V8H3.5C2.67157 8 2 7.32843 2 6.5V3.5Z"
        fill="currentColor"
      />
      <path
        d="M21 3.5C21 2.67157 21.6716 2 22.5 2H26.5C30.6421 2 34 5.35786 34 9.5V10.5C34 14.6421 30.6421 18 26.5 18H22.5C21.6716 18 21 17.3284 21 16.5V3.5ZM26 7V13H26.5C28.1569 13 29.5 11.6569 29.5 10C29.5 8.34315 28.1569 7 26.5 7H26Z"
        fill="currentColor"
      />
    </svg>
  );
}
