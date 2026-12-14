'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { deleteAccountData, deleteProject } from '@/app/app/actions';

export function DeleteConfirmationControls({
  projectId,
  projectName,
}: {
  projectId: string | null;
  projectName: string | null;
}) {
  const [openProjectDialog, setOpenProjectDialog] = useState(false);
  const [openAccountDialog, setOpenAccountDialog] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      {projectId ? (
        <Dialog open={openProjectDialog} onOpenChange={setOpenProjectDialog}>
          <DialogTrigger asChild>
            <button type="button" className="button-tonal h-[44px] px-5">
              Delete Project &amp; All 12 Blocks
            </button>
          </DialogTrigger>
          <DialogContent className="rounded-[28px] border border-[#F5C6BC] bg-danger-tint p-8 shadow-[inset_0_0_0_1px_var(--border)]">
            <DialogHeader>
              <DialogTitle className="type-h4 text-foreground">
                Delete {projectName ?? 'project'}?
              </DialogTitle>
              <DialogDescription className="type-body-sm text-muted-foreground">
                This permanently removes the project, all 12 generated blocks, buyer threads, and
                scan telemetry. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => setOpenProjectDialog(false)}
                className="button-ghost h-[44px] px-5"
              >
                Cancel
              </button>
              <form action={deleteProject}>
                <input type="hidden" name="projectId" value={projectId} />
                <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full bg-danger px-5 text-sm font-semibold text-white hover:bg-danger/90">
                  Confirm Delete Project
                </button>
              </form>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}

      <Dialog open={openAccountDialog} onOpenChange={setOpenAccountDialog}>
        <DialogTrigger asChild>
          <button type="button" className="button-ghost h-[44px] px-5">
            Delete Account Permanently
          </button>
        </DialogTrigger>
        <DialogContent className="rounded-[28px] border border-[#F5C6BC] bg-danger-tint p-8 shadow-[inset_0_0_0_1px_var(--border)]">
          <DialogHeader>
            <DialogTitle className="type-h4 text-foreground">
              Delete account and all stored data?
            </DialogTitle>
            <DialogDescription className="type-body-sm text-muted-foreground">
              This removes your GitHub integration token, projects, and active report data, then
              signs you out immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setOpenAccountDialog(false)}
              className="button-ghost h-[44px] px-5"
            >
              Cancel
            </button>
            <form action={deleteAccountData}>
              <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-full bg-danger px-5 text-sm font-semibold text-white hover:bg-danger/90">
                Delete Account Permanently
              </button>
            </form>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
