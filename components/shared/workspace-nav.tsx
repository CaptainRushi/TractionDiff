'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FolderOpen, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

export function WorkspaceNav() {
  const pathname = usePathname();
  return <nav aria-label="Workspace pages" className="-mb-3 mt-2 flex w-full gap-6 text-sm">{[{ href: '/app', label: 'Your scans', icon: FolderOpen }, { href: '/app/new', label: 'New scan', icon: Plus }].map(({ href, label, icon: Icon }) => {
    const active = href === '/app' ? pathname !== '/app/new' : pathname === href;
    return <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={cn('flex min-h-11 items-center gap-2 border-b-2 px-1', active ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}><Icon className="size-3.5" />{label}</Link>;
  })}</nav>;
}
