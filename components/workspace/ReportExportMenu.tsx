'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type ExportFormat = 'pdf' | 'md' | 'json';

function parseFilename(header: string | null, fallback: string): string {
  if (!header) return fallback;
  const match = /filename="([^"]+)"/i.exec(header);
  return match?.[1] ?? fallback;
}

export function ReportExportMenu({
  projectId,
  paid,
  compact = false,
  disabled = false,
}: {
  projectId: string;
  paid: boolean;
  compact?: boolean;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState<ExportFormat | 'copy' | null>(null);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  async function download(format: ExportFormat) {
    setLoading(format);
    try {
      const response = await fetch(`/api/scans/${projectId}/export?format=${format}`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        const err = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(err?.error ?? 'Export failed');
      }
      const blob = await response.blob();
      const filename = parseFilename(
        response.headers.get('content-disposition'),
        `tractiondiff-report.${format}`,
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${format.toUpperCase()} report.`);
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not export report.');
    } finally {
      setLoading(null);
    }
  }

  async function copyMarkdown() {
    setLoading('copy');
    try {
      const response = await fetch(`/api/scans/${projectId}/export?format=md`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        const err = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(err?.error ?? 'Could not copy report');
      }
      const text = await response.text();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Copied Markdown report.');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not copy Markdown.');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <Button
        type="button"
        variant="outline"
        disabled={disabled || loading !== null}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Download report"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'glass-pill cursor-pointer rounded-full text-xs font-medium',
          compact ? 'h-9 px-3' : 'h-10 px-4',
        )}
      >
        {loading ? (
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="size-3.5" aria-hidden="true" />
        )}
        {!compact && <span>Download</span>}
        <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
      </Button>

      {open ? (
        <div
          role="menu"
          aria-label="Report export formats"
          className="absolute right-0 z-50 mt-2 w-64 rounded-[20px] border border-border bg-card p-2 shadow-lg"
        >
          <p className="px-2.5 py-1.5 type-caption text-muted-foreground">
            {paid
              ? 'Full 12-block report export'
              : 'Free export includes Blocks 01, 02, 10 + 1 lead'}
          </p>

          <div className="my-1 h-px bg-border" />

          <button
            type="button"
            role="menuitem"
            disabled={loading !== null}
            onClick={() => void download('pdf')}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <FileText className="size-3.5 text-muted-foreground" aria-hidden="true" />
              Download PDF (.pdf)
            </span>
            {loading === 'pdf' ? <Loader2 className="size-3 animate-spin" /> : null}
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={loading !== null}
            onClick={() => void download('md')}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <FileCode2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
              Download Markdown (.md)
            </span>
            {loading === 'md' ? <Loader2 className="size-3 animate-spin" /> : null}
          </button>

          <button
            type="button"
            role="menuitem"
            disabled={loading !== null}
            onClick={() => void download('json')}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              <FileJson className="size-3.5 text-muted-foreground" aria-hidden="true" />
              Download JSON (.json)
            </span>
            {loading === 'json' ? <Loader2 className="size-3 animate-spin" /> : null}
          </button>

          <div className="my-1 h-px bg-border" />

          <button
            type="button"
            role="menuitem"
            disabled={loading !== null}
            onClick={() => void copyMarkdown()}
            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
          >
            <span className="flex items-center gap-2">
              {copied ? (
                <Check className="size-3.5 text-success-text" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
              )}
              {copied ? '✓ Copied Markdown' : 'Copy Report as Markdown'}
            </span>
            {loading === 'copy' ? <Loader2 className="size-3 animate-spin" /> : null}
          </button>
        </div>
      ) : null}
    </div>
  );
}
