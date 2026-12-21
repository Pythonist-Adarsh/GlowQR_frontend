import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Smartphone, Star, Wifi, Zap } from 'lucide-react';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { Footer } from '@/components/landing/Footer';
import { OneTapWaitlistForm } from '@/components/waitlist/OneTapWaitlistForm';

export const metadata: Metadata = {
  title: 'GlowQR 1-Tap — Early Access Program',
  description:
    'Get early access to GlowQR 1-Tap. Your customer taps the NFC card and your Google review page opens instantly.',
  alternates: {
    canonical: 'https://www.glowqr.com/early-access',
  },
};

export default function EarlyAccessPage() {
  return (
    <div className="early-access-page min-h-screen flex flex-col font-sans bg-[var(--bg-primary)] text-[var(--text-primary)] overflow-x-hidden">
      <LandingNavbar forceScrolled={true} />

      <main className="ea-aurora-bg flex-1 pt-20 md:pt-24 pb-14 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Hero block (compact above form on mobile, top-left on desktop) */}
          <div className="ea-stagger-1 lg:col-span-6 lg:col-start-1 lg:row-start-1">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-secondary)] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              <Smartphone className="h-3.5 w-3.5" />
              EARLY ACCESS PROGRAM
            </span>
            <h1 className="mt-3 font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.2]">
              <span className="block text-[var(--text-primary)]">Get early access to</span>
              <span className="mt-1 block whitespace-nowrap bg-gradient-to-r from-neutral-900 via-neutral-600 to-neutral-900 dark:from-white dark:via-neutral-300 dark:to-white bg-clip-text text-transparent">
                GlowQR 1-Tap
              </span>
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-lg">
              Customer taps the NFC card and your Google review page opens instantly — zero friction at the counter.
            </p>
          </div>

          {/* Right sticky glassmorphism form card (first under headline on 375px mobile) */}
          <div className="ea-stagger-2 lg:col-span-6 lg:col-start-7 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24 relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-neutral-500/10 dark:bg-white/5 blur-3xl"
            />
            <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-neutral-300/80 via-neutral-200/80 to-neutral-200/60 dark:from-white/20 dark:via-white/10 dark:to-white/5 shadow-xl shadow-black/5 dark:shadow-black/40">
              <div className="rounded-[calc(1.5rem-1px)] bg-white/95 dark:bg-[#111111]/95 backdrop-blur-xl p-5 sm:p-8">
                <Suspense fallback={<div className="min-h-[468px] animate-pulse rounded-2xl bg-[var(--bg-secondary)]" />}>
                  <OneTapWaitlistForm />
                </Suspense>
              </div>
            </div>
          </div>

          {/* Left Bento Grid (below form on mobile, bottom-left on desktop) */}
          <div className="ea-stagger-3 lg:col-span-6 lg:col-start-1 lg:row-start-2 space-y-4">
            {/* 1. Large animated Phone + NFC Card Bento Card */}
            <div className="relative overflow-hidden rounded-3xl border border-neutral-200/90 dark:border-white/10 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Instant NFC Tap
                  </span>
                  <h2 className="mt-1 font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                    Tap card. Review screen opens.
                  </h2>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white">
                  <Wifi className="h-4 w-4 rotate-90" />
                </span>
              </div>

              {/* Pure CSS/SVG Phone + NFC Tap Illustration */}
              <div className="mt-5 relative flex items-center justify-center py-3">
                {/* Expanding NFC tap rings */}
                <div className="relative flex items-center justify-center gap-4 sm:gap-6">
                  {/* NFC Card */}
                  <div className="ea-card-tap relative z-10 w-28 sm:w-32 rounded-2xl border border-white/15 bg-gradient-to-br from-[#111111] via-[#262626] to-[#111111] p-3 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold tracking-wider uppercase opacity-90">1-Tap</span>
                      <Wifi className="h-3.5 w-3.5 rotate-90 opacity-90" />
                    </div>
                    <div className="mt-5 text-[11px] font-semibold opacity-95">GlowQR Card</div>
                  </div>

                  {/* Tap Pulse Rings */}
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                    <span className="ea-nfc-ring absolute inset-0 rounded-full border-2 border-neutral-900/45 dark:border-white/45" />
                    <span className="ea-nfc-ring-delay absolute inset-0 rounded-full border-2 border-neutral-900/25 dark:border-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-neutral-900 dark:bg-white" />
                  </div>

                  {/* Phone with appearing Review Screen */}
                  <div className="w-36 sm:w-40 rounded-2xl border-2 border-neutral-200 dark:border-white/15 bg-neutral-50 dark:bg-[#1a1a1a] p-2.5 shadow-md">
                    <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-neutral-300 dark:bg-white/20" />
                    <div className="ea-review-pop rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#111111] p-2.5 text-center">
                      <div className="flex justify-center gap-0.5 text-amber-400">
                        <Star className="h-3 w-3 fill-amber-400" />
                        <Star className="h-3 w-3 fill-amber-400" />
                        <Star className="h-3 w-3 fill-amber-400" />
                        <Star className="h-3 w-3 fill-amber-400" />
                        <Star className="h-3 w-3 fill-amber-400" />
                      </div>
                      <p className="mt-1.5 text-[10px] font-semibold text-[var(--text-primary)]">
                        Share your review
                      </p>
                      <div className="mt-1.5 h-1.5 w-full rounded bg-neutral-200 dark:bg-white/15" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Two smaller Bento Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-neutral-200/90 dark:border-white/10 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md p-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white">
                  <Zap className="h-4 w-4" />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
                  No camera, no typing
                </p>
                <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Faster than scanning a QR so more guests complete their review.
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-200/90 dark:border-white/10 bg-white/95 dark:bg-[#111111]/95 backdrop-blur-md p-4">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white">
                  <Wifi className="h-4 w-4 rotate-90" />
                </span>
                <p className="mt-2.5 text-sm font-semibold text-[var(--text-primary)]">
                  Works with any NFC phone
                </p>
                <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Ready out of the box for modern Android and iPhone devices.
                </p>
              </div>
            </div>

            {/* 3. Slim 3-step strip */}
            <div className="rounded-2xl border border-neutral-200/90 dark:border-white/10 bg-neutral-50/90 dark:bg-[#111111]/95 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
              <span className="flex items-center gap-1.5">
                <span className="font-bold text-neutral-900 dark:text-white">1.</span> Tap
              </span>
              <span className="text-neutral-400 dark:text-neutral-500">→</span>
              <span className="flex items-center gap-1.5">
                <span className="font-bold text-neutral-900 dark:text-white">2.</span> Review page opens
              </span>
              <span className="text-neutral-400 dark:text-neutral-500">→</span>
              <span className="flex items-center gap-1.5">
                <span className="font-bold text-neutral-900 dark:text-white">3.</span> Review posted
              </span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
