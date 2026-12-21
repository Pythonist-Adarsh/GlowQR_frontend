'use client';

import Link from 'next/link';
import { Smartphone } from 'lucide-react';

export function OneTapSection() {
  return (
    <section className="py-12 px-4 border-t border-b border-[var(--border-default)] bg-[var(--bg-secondary)] relative z-10">
      <div className="mx-auto max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1A8A3C] dark:text-[#28b856]">
            <Smartphone className="h-3.5 w-3.5" />
            Early Access Program
          </span>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            Get early access to GlowQR 1-Tap
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-[var(--text-secondary)]">
            Customer taps the NFC card and the review page opens.
          </p>
        </div>
        <Link
          href="/early-access"
          className="shrink-0 rounded-xl bg-[#1A8A3C] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#1A8A3C]/20 transition hover:bg-[#157332] w-full sm:w-auto text-center"
        >
          Join Early Access
        </Link>
      </div>
    </section>
  );
}
