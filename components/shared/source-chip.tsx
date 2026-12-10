import { FileCode2, Link2 } from 'lucide-react';

export function SourceChip({ source }: { source: string }) {
  const isUrl = /^https?:\/\//i.test(source);
  const label = source.length > 40 ? `${source.slice(0, 18)}…${source.slice(-18)}` : source;
  const content = <>{isUrl ? <Link2 className="size-3 shrink-0" aria-hidden="true" /> : <FileCode2 className="size-3 shrink-0" aria-hidden="true" />}<span className="truncate">{label}</span></>;
  const className = 'inline-flex max-w-full items-center gap-1.5 rounded border border-border bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground';
  return isUrl ? <a href={source} target="_blank" rel="noopener noreferrer" aria-label={`Source: ${source}`} className={`${className} min-h-11 hover:border-info hover:text-info-text md:min-h-0`}>{content}</a> : <span aria-label={`Source: ${source}`} title={source} className={className}>{content}</span>;
}
