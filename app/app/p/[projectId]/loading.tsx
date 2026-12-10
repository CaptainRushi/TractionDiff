import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="space-y-7" aria-busy="true" aria-label="Loading your report">
      <span role="status" className="sr-only">Loading your report</span>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-10 w-2/5" />
      <Skeleton className="h-4 w-3/5" />
      <Skeleton className="h-12 w-full" />
      <div className="grid gap-6 lg:grid-cols-[1fr_290px]"><Skeleton className="h-80 w-full" /><Skeleton className="h-72 w-full" /></div>
    </div>
  );
}
