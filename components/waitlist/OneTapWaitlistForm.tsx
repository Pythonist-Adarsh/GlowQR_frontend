'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api-config';

const CONSENT_TEXT =
  'I agree that GlowQR may contact me on WhatsApp and email about 1-Tap.';

export function OneTapWaitlistForm() {
  const searchParams = useSearchParams();

  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [utms, setUtms] = useState<Record<string, string>>({});

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    const collected: Record<string, string> = {};
    keys.forEach((k) => {
      const val = searchParams.get(k);
      if (val) collected[k] = val;
    });
    setUtms(collected);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !businessName.trim() || !whatsapp.trim() || !email.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!consent) {
      setError('Please agree to be contacted on WhatsApp and email.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          business_name: businessName.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          consent,
          consent_text: CONSENT_TEXT,
          source: 'early-access',
          website,
          ...utms,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data?.detail === 'string'
            ? data.detail
            : Array.isArray(data?.detail) && data.detail[0]?.msg
              ? data.detail[0].msg.replace(/^Value error,\s*/i, '')
              : 'Could not submit your request. Please check your details.';
        throw new Error(msg);
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 sm:p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="font-display text-xl font-bold text-white">
          You&apos;re in! We&apos;ll message you on WhatsApp soon.
        </h2>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-left">
      {/* Honeypot field hidden from users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="ea-name" className="block text-sm font-medium text-neutral-300 mb-1.5">
          Name <span className="text-red-400">*</span>
        </label>
        <input
          id="ea-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your full name"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
        />
      </div>

      <div>
        <label htmlFor="ea-business" className="block text-sm font-medium text-neutral-300 mb-1.5">
          Business Name <span className="text-red-400">*</span>
        </label>
        <input
          id="ea-business"
          type="text"
          required
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          placeholder="e.g. Spice Garden Cafe"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
        />
      </div>

      <div>
        <label htmlFor="ea-whatsapp" className="block text-sm font-medium text-neutral-300 mb-1.5">
          WhatsApp Number <span className="text-red-400">*</span>
        </label>
        <input
          id="ea-whatsapp"
          type="tel"
          required
          inputMode="numeric"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          placeholder="10-digit Indian mobile (e.g. 98XXXXXXXX)"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
        />
      </div>

      <div>
        <label htmlFor="ea-email" className="block text-sm font-medium text-neutral-300 mb-1.5">
          Email <span className="text-red-400">*</span>
        </label>
        <input
          id="ea-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@gmail.com"
          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-neutral-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
        />
      </div>

      <label className="flex items-start gap-3 pt-1 cursor-pointer select-none">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 rounded border-white/25 bg-white/5 text-emerald-500 focus:ring-emerald-500"
        />
        <span className="text-xs leading-relaxed text-neutral-300">
          {CONSENT_TEXT}{' '}
          <Link href="/privacy" className="text-emerald-400 underline underline-offset-2 hover:text-emerald-300">
            Privacy Policy
          </Link>
        </span>
      </label>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-emerald-950/30 transition hover:bg-emerald-500 disabled:opacity-60 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          'Join Early Access'
        )}
      </button>
    </form>
  );
}
