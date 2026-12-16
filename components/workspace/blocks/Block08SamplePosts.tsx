'use client';

import { useState } from 'react';
import { CopyPillButton } from '@/components/shared/copy-pill-button';
import { PlatformIcon } from '@/components/shared/platform-icon';
import type { Block08Payload } from '@/lib/design/v2-types';
import { cn } from '@/lib/utils';

export function Block08SamplePosts({ data }: { data: Block08Payload }) {
  const [selectedChannel, setSelectedChannel] = useState<string>(data.posts[0]?.channel ?? 'X Thread');
  const active = data.posts.find((p) => p.channel === selectedChannel) ?? data.posts[0];

  if (!active) return null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {data.posts.map((post) => (
          <button
            key={post.channel}
            type="button"
            onClick={() => setSelectedChannel(post.channel)}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
              active.channel === post.channel
                ? 'bg-foreground text-card'
                : 'bg-muted text-foreground hover:bg-foreground/10',
            )}
          >
            <PlatformIcon platform={post.channel} inverted={active.channel === post.channel} />
            <span>{post.channel}</span>
          </button>
        ))}
      </div>

      <div className="rounded-[24px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="type-h4 text-foreground">{active.title}</h4>
            <p className="type-caption mt-1 tabular-nums text-muted-foreground">
              {active.body.length} characters · {active.safetyNote}
            </p>
          </div>
          <CopyPillButton text={`${active.title}\n\n${active.body}`} label="Copy Post" variant="primary" />
        </div>

        <div className="rounded-[20px] bg-muted p-5">
          <p className="type-body-sm whitespace-pre-wrap text-foreground">{active.body}</p>
        </div>

        {active.extraDetail ? (
          <p className="type-caption rounded-full bg-muted px-4 py-2 text-foreground">
            {active.extraDetail}
          </p>
        ) : null}
      </div>
    </div>
  );
}
