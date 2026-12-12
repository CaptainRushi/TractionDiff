'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function DeleteAccountButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove() {
    if (!window.confirm('Delete your account and every scan? This cannot be undone.')) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/account', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE' }),
      });
      if (!response.ok) throw new Error('Account deletion failed');
      router.push('/');
      router.refresh();
    } catch {
      setError('Could not delete the account. Try again.');
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2 pt-2">
      <Button type="button" variant="destructive" size="sm" onClick={() => void remove()} disabled={busy}>
        {busy ? 'Deleting account…' : 'Delete account'}
      </Button>
      {error ? <p role="alert" className="text-xs text-danger-text">{error}</p> : null}
    </div>
  );
}
