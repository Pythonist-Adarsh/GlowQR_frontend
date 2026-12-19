'use client';

import Link from 'next/link';
import { Smartphone } from 'lucide-react';

export function OneTapSection() {
  return (
    <section className="py-12 px-4 border-t border-b border-white/10 bg-[#0F1117] relative z-10">
      <div className="mx-auto max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <Smartphone className="h-3.5 w-3.5" />
            Early Access Program
          </span>
          <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-white">
            Get early access to GlowQR 1-Tap
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-neutral-400">
            Customer taps the NFC card and the review page opens.
          </p>
        </div>
        <Link
          href="/early-access"
          className="shrink-0 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-500 w-full sm:w-auto text-center"
        >
          Join Early Access
        </Link>
      </div>
    </section>
  );
}
