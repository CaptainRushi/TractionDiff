'use client';

import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function SubmitButton({ children, pendingLabel, disabled = false, variant = 'default', className }: { children: React.ReactNode; pendingLabel: string; disabled?: boolean; variant?: 'default' | 'outline'; className?: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit" variant={variant} disabled={disabled || pending} aria-disabled={disabled || pending} className={className}>{pending ? <><Loader2 className="size-4 animate-spin" aria-hidden="true" />{pendingLabel}</> : children}</Button>;
}
