'use client';

import Link from 'next/link';
import { Smartphone } from 'lucide-react';

export function OneTapSection() {
  return (
    <section className="py-12 px-4 border-t border-b border-[var(--border-default)] bg-[var(--bg-secondary)] relative z-10">
      <div className="mx-auto max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-primary)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            <Smartphone className="h-3.5 w-3.5" />
            Early Access Program
          </span>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Get early access to GlowQR 1-Tap
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[var(--text-secondary)]">
            Customer taps the NFC card and the review page opens.
          </p>
        </div>
        <Link
          href="/early-access"
          className="group relative shrink-0 inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border border-white/15 bg-gradient-to-r from-[#111111] via-[#262626] to-[#111111] px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:scale-[1.02] hover:shadow-xl active:scale-[0.98] dark:border-white/20 w-full sm:w-auto text-center"
        >
          <span>Join Early Access</span>
          <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
        </Link>
      </div>
    </section>
  );
}
