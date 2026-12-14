import { FileCode2, Link2 } from 'lucide-react';

export function SourceChip({ source }: { source: string }) {
  const isUrl = /^https?:\/\//i.test(source);
  const label = source.length > 40 ? `${source.slice(0, 18)}…${source.slice(-18)}` : source;
  const content = (
    <>
      {isUrl ? (
        <Link2 className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : (
        <FileCode2 className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      )}
      <span className="truncate font-mono tabular-nums">{label}</span>
    </>
  );
  const className =
    'inline-flex max-w-full items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground shadow-[inset_0_0_0_1px_rgba(20,20,20,0.06)] transition duration-150';
  return isUrl ? (
    <a
      href={source}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Source: ${source}`}
      className={`${className} hover:text-foreground hover:bg-foreground/[0.08]`}
    >
      {content}
    </a>
  ) : (
    <span aria-label={`Source: ${source}`} title={source} className={className}>
      {content}
    </span>
  );
}
