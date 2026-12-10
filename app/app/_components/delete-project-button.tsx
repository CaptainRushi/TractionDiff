'use client';

import { Button } from '@/components/ui/button';

export function DeleteProjectButton() {
  return (
    <Button
      type="submit"
      variant="destructive"
      size="sm"
      onClick={(event) => {
        if (!window.confirm('Delete this scan and all its report data? This cannot be undone.')) {
          event.preventDefault();
        }
      }}
    >
      Delete
    </Button>
  );
}
