import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Smartphone } from 'lucide-react';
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
    <div className="min-h-screen flex flex-col font-sans bg-[#0B0C10] text-white overflow-x-hidden">
      <LandingNavbar forceScrolled={true} />
      <main className="flex-1 pt-28 pb-16 px-4 sm:px-6">
        <div className="mx-auto max-w-xl">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Smartphone className="h-3.5 w-3.5" />
              Early Access Program
            </span>
            <h1 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Get early access to GlowQR 1-Tap
            </h1>
            <p className="mt-3 text-base text-neutral-400 leading-relaxed">
              Your customer taps the NFC card and the review page opens — no camera, no typing, no friction.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-8 shadow-2xl backdrop-blur-md">
            <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-white/5" />}>
              <OneTapWaitlistForm />
            </Suspense>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
