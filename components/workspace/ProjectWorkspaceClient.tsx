'use client';

import { useState } from 'react';
import { TwelveBlockWorkspace } from '@/components/workspace/TwelveBlockWorkspace';
import { setSignalStatus } from '@/app/app/p/[projectId]/actions';
import type { TwelveBlockReport } from '@/lib/design/v2-types';

export function ProjectWorkspaceClient({ report }: { report: TwelveBlockReport }) {
  const [currentReport, setCurrentReport] = useState(report);

  const handleSignalStatusUpdate = async (
    signalId: string,
    status: 'copied' | 'replied' | 'dismissed',
  ) => {
    setCurrentReport((prev) => ({
      ...prev,
      blocks: {
        ...prev.blocks,
        '09': {
          ...prev.blocks['09'],
          signals: prev.blocks['09'].signals.map((sig) =>
            sig.id === signalId ? { ...sig, status } : sig,
          ),
        },
      },
    }));

    const formData = new FormData();
    formData.set('signalId', signalId);
    formData.set('status', status);
    try {
      await setSignalStatus(formData);
    } catch {
      // Non-blocking status sync failure
    }
  };

  return (
    <TwelveBlockWorkspace
      report={currentReport}
      onSignalStatusUpdate={handleSignalStatusUpdate}
    />
  );
}
