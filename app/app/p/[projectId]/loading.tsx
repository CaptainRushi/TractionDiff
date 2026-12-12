import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6" aria-busy="true">
      <Skeleton className="h-9 w-56 rounded-full" />
      <Skeleton className="h-5 w-72 rounded-full" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-36 rounded-[24px]" />
        <Skeleton className="h-36 rounded-[24px]" />
        <Skeleton className="h-36 rounded-[24px]" />
      </div>
      <Skeleton className="h-48 w-full rounded-[24px]" />
    </div>
  );
}
