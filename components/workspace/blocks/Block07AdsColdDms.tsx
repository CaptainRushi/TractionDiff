'use client';

import { useState } from 'react';
import { CopyPillButton } from '@/components/shared/copy-pill-button';
import type { Block07Payload } from '@/lib/design/v2-types';
import { cn } from '@/lib/utils';

type Tab = 'organic' | 'paid' | 'dms';

export function Block07AdsColdDms({ data }: { data: Block07Payload }) {
  const [tab, setTab] = useState<Tab>('organic');
  const [dmPlatform, setDmPlatform] = useState<'X' | 'Reddit' | 'LinkedIn' | 'IndieHackers'>('X');

  const activeDm = data.coldDms.find((d) => d.platform === dmPlatform) ?? data.coldDms[0];

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#4040400F] p-1">
        {(
          [
            { id: 'organic', label: 'Free Organic Ads' },
            { id: 'paid', label: 'Paid Ads Blueprint' },
            { id: 'dms', label: 'Cold DM Scripts' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
              tab === item.id
                ? 'bg-[#141414] text-[#FFFFFF]'
                : 'text-[#707070] hover:text-[#141414]',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'organic' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {data.organicPlays.map((play) => (
            <div
              key={play.channel}
              className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="type-label-sm text-[#141414]">{play.channel}</h4>
                <span className="rounded-full bg-[#4040400F] px-2.5 py-0.5 type-caption text-[#141414]">
                  {play.frequency}
                </span>
              </div>
              <p className="type-body-sm text-[#141414]">{play.hook}</p>
              <p className="type-caption text-[#707070]">Guardrail: {play.stopRule}</p>
            </div>
          ))}
        </div>
      ) : null}

      {tab === 'paid' ? (
        <div className="overflow-x-auto rounded-[24px] bg-[#FFFFFF] shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)]">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-[#141414]/[0.08] type-caption text-[#707070]">
                <th className="px-5 py-3.5 font-semibold">Network</th>
                <th className="px-5 py-3.5 font-semibold">Prerequisite Gate</th>
                <th className="px-5 py-3.5 font-semibold">Max Starter Budget</th>
                <th className="px-5 py-3.5 font-semibold">Sample Headline</th>
                <th className="px-5 py-3.5 font-semibold">Stop-Loss Rule</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/[0.06]">
              {data.paidBlueprints.map((row) => (
                <tr key={row.network} className="align-top">
                  <td className="px-5 py-4 type-label-sm text-[#141414]">{row.network}</td>
                  <td className="px-5 py-4 type-caption text-[#707070]">{row.prerequisiteGate}</td>
                  <td className="px-5 py-4 type-caption font-semibold tabular-nums text-[#141414]">
                    {row.maxStarterBudget}
                  </td>
                  <td className="px-5 py-4 type-body-sm text-[#141414]">{row.sampleHeadline}</td>
                  <td className="px-5 py-4 type-caption text-[#707070]">{row.stopLossRule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === 'dms' && activeDm ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {data.coldDms.map((dm) => (
              <button
                key={dm.platform}
                type="button"
                onClick={() => setDmPlatform(dm.platform)}
                className={cn(
                  'h-9 rounded-full px-4 type-caption font-semibold transition duration-150 cursor-pointer',
                  dmPlatform === dm.platform
                    ? 'bg-[#141414] text-[#FFFFFF]'
                    : 'bg-[#4040400F] text-[#141414] hover:bg-[#141414]/10',
                )}
              >
                {dm.platform}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-[24px] bg-[#FFFFFF] p-6 shadow-[inset_0_0_0_1px_rgba(20,20,20,0.08)] flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="type-caption font-semibold text-[#707070]">Opening DM</span>
                  <CopyPillButton text={activeDm.openingDm} label="Copy Opening DM" variant="primary" />
                </div>
                <p className="type-body-sm mt-4 whitespace-pre-wrap text-[#141414]">
                  {activeDm.openingDm}
                </p>
              </div>
              <p className="type-caption border-t border-[#141414]/[0.06] pt-3 text-[#707070]">
                Anti-Spam Rule: {activeDm.antiSpamRule}
              </p>
            </div>

            <div className="rounded-[24px] bg-[#4040400F] p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="type-caption font-semibold text-[#707070]">Day-4 Follow-Up</span>
                  <CopyPillButton text={activeDm.day4FollowUp} label="Copy Follow-Up" variant="ghost" />
                </div>
                <p className="type-body-sm mt-4 whitespace-pre-wrap text-[#141414]">
                  {activeDm.day4FollowUp}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
