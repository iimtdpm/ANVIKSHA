import type { ReactNode } from 'react';

const TONES = {
  neutral: 'border-rule bg-parchment text-ink',
  amber: 'border-[#e2c068] bg-simulated-bg text-simulated',
  strong: 'border-verified/40 bg-verified/10 text-verified-ink',
  weak: 'border-contradicted/40 bg-contradicted/10 text-contradicted',
} as const;

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.8125rem] font-medium ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}
