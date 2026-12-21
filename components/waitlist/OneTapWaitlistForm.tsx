'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Store,
  User,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api-config';

const CONSENT_TEXT =
  'I agree that GlowQR may contact me on WhatsApp and email about 1-Tap.';

interface FieldErrors {
  name?: string;
  businessName?: string;
  whatsapp?: string;
  email?: string;
  consent?: string;
}

function normalizeWhatsappPreview(raw: string): string {
  let cleaned = raw.replace(/[\s\-()]+/g, '').trim();
  if (cleaned.startsWith('+91')) cleaned = cleaned.slice(3);
  else if (cleaned.startsWith('91') && cleaned.length === 12) cleaned = cleaned.slice(2);
  if (cleaned.startsWith('0') && cleaned.length === 11) cleaned = cleaned.slice(1);
  return cleaned;
}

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
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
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

  const validateFields = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (name.trim().length < 2) errs.name = 'Enter your full name (at least 2 characters).';
    if (businessName.trim().length < 2) errs.businessName = 'Enter your business name.';
    const normPhone = normalizeWhatsappPreview(whatsapp);
    if (!/^[6-9]\d{9}$/.test(normPhone)) {
      errs.whatsapp = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!consent) {
      errs.consent = 'Please agree to be contacted on WhatsApp and email.';
    }
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const errs = validateFields();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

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
      <div className="min-h-[468px] flex flex-col items-center justify-center text-center px-2 py-6">
        <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-900/10 dark:bg-white/10 text-neutral-900 dark:text-white">
          <span className="ea-success-burst absolute inset-0 rounded-full border-2 border-neutral-900/40 dark:border-white/40" />
          <span className="ea-nfc-ring absolute inset-0 rounded-full border border-neutral-900/25 dark:border-white/25" />
          <CheckCircle2 className="relative h-9 w-9" />
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
          You&apos;re in! We&apos;ll message you on WhatsApp soon.
        </h2>
        <p className="mt-2.5 text-sm text-[var(--text-secondary)] max-w-xs">
          Keep an eye on your WhatsApp for a quick message from our team.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center rounded-xl border border-[var(--border-card)] bg-[var(--bg-secondary)] px-5 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-neutral-900/40 dark:hover:border-white/40"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="min-h-[468px] flex flex-col justify-between space-y-4 text-left">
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

      <div className="space-y-3.5">
        <div>
          <label htmlFor="ea-name" className="block text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-200 mb-1.5">
            Name <span className="text-red-500">*</span>
          </label>
          <div className="relative group">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500 dark:text-neutral-400 transition-colors group-focus-within:text-neutral-900 dark:group-focus-within:text-white" />
            <input
              id="ea-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
              }}
              placeholder="Your full name"
              className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/[0.05] pl-10 pr-4 py-2.5 text-sm sm:text-base text-neutral-900 dark:text-white placeholder:text-neutral-500 dark:placeholder:text-neutral-400 transition duration-150 focus:border-neutral-900 dark:focus:border-white focus:bg-white dark:focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-neutral-900/15 dark:focus:ring-white/20"
            />
          </div>
          {fieldErrors.name && <p className="mt-1 text-xs text-red-500">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="ea-business" className="block text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-200 mb-1.5">
            Business Name <span className="text-red-500">*</span>
          </label>
          <div className="relative group">
            <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500 dark:text-neutral-400 transition-colors group-focus-within:text-neutral-900 dark:group-focus-within:text-white" />
            <input
              id="ea-business"
              name="business_name"
              type="text"
              autoComplete="organization"
              required
              value={businessName}
              onChange={(e) => {
                setBusinessName(e.target.value);
                if (fieldErrors.businessName) setFieldErrors((p) => ({ ...p, businessName: undefined }));
              }}
              placeholder="e.g. Spice Garden Cafe"
              className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/[0.05] pl-10 pr-4 py-2.5 text-sm sm:text-base text-neutral-900 dark:text-white placeholder:text-neutral-500 dark:placeholder:text-neutral-400 transition duration-150 focus:border-neutral-900 dark:focus:border-white focus:bg-white dark:focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-neutral-900/15 dark:focus:ring-white/20"
            />
          </div>
          {fieldErrors.businessName && <p className="mt-1 text-xs text-red-500">{fieldErrors.businessName}</p>}
        </div>

        <div>
          <label htmlFor="ea-whatsapp" className="block text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-200 mb-1.5">
            WhatsApp Number <span className="text-red-500">*</span>
          </label>
          <div className="flex rounded-xl border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/[0.05] transition duration-150 focus-within:border-neutral-900 dark:focus-within:border-white focus-within:bg-white dark:focus-within:bg-white/[0.08] focus-within:ring-2 focus-within:ring-neutral-900/15 dark:focus-within:ring-white/20 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 border-r border-neutral-300 dark:border-white/15 bg-neutral-100 dark:bg-white/[0.07] px-3 text-sm font-semibold tabular-nums text-neutral-700 dark:text-neutral-200 select-none">
              <MessageCircle className="h-4 w-4 text-neutral-900 dark:text-white" />
              +91
            </span>
            <input
              id="ea-whatsapp"
              name="whatsapp"
              type="tel"
              autoComplete="tel-national"
              required
              inputMode="numeric"
              value={whatsapp}
              onChange={(e) => {
                setWhatsapp(e.target.value);
                if (fieldErrors.whatsapp) setFieldErrors((p) => ({ ...p, whatsapp: undefined }));
              }}
              placeholder="98XXXXXXXX"
              className="w-full bg-transparent px-3.5 py-2.5 text-sm sm:text-base tabular-nums text-neutral-900 dark:text-white placeholder:text-neutral-500 dark:placeholder:text-neutral-400 focus:outline-none"
            />
          </div>
          {fieldErrors.whatsapp && <p className="mt-1 text-xs text-red-500">{fieldErrors.whatsapp}</p>}
        </div>

        <div>
          <label htmlFor="ea-email" className="block text-xs font-semibold uppercase tracking-wide text-neutral-700 dark:text-neutral-200 mb-1.5">
            Email <span className="text-red-500">*</span>
          </label>
          <div className="relative group">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500 dark:text-neutral-400 transition-colors group-focus-within:text-neutral-900 dark:group-focus-within:text-white" />
            <input
              id="ea-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@gmail.com"
              className="w-full rounded-xl border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-white/[0.05] pl-10 pr-4 py-2.5 text-sm sm:text-base text-neutral-900 dark:text-white placeholder:text-neutral-500 dark:placeholder:text-neutral-400 transition duration-150 focus:border-neutral-900 dark:focus:border-white focus:bg-white dark:focus:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-neutral-900/15 dark:focus:ring-white/20"
            />
          </div>
          {fieldErrors.email && <p className="mt-1 text-xs text-red-500">{fieldErrors.email}</p>}
        </div>

        <div>
          <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                if (fieldErrors.consent) setFieldErrors((p) => ({ ...p, consent: undefined }));
              }}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 dark:border-white/25 accent-neutral-900 dark:accent-white focus:ring-neutral-900 dark:focus:ring-white"
            />
            <span className="text-xs leading-relaxed text-neutral-700 dark:text-neutral-300">
              {CONSENT_TEXT}{' '}
              <Link href="/privacy" className="font-semibold text-neutral-900 dark:text-white underline underline-offset-2 hover:opacity-80">
                Privacy Policy
              </Link>
            </span>
          </label>
          {fieldErrors.consent && <p className="mt-1 text-xs text-red-500">{fieldErrors.consent}</p>}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs sm:text-sm text-red-500">
          {error}
        </div>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={loading}
          className="ea-btn-shine-wrap relative overflow-hidden w-full rounded-xl border border-white/15 bg-gradient-to-r from-[#111111] via-[#262626] to-[#111111] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-black/15 dark:shadow-black/40 transition duration-150 hover:opacity-95 active:scale-[0.985] focus:outline-none focus:ring-2 focus:ring-neutral-900/40 dark:focus:ring-white/40 disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="ea-btn-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full"
          />
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
              Submitting...
            </>
          ) : (
            <span className="relative">Join Early Access</span>
          )}
        </button>
        <p className="mt-2.5 text-center text-xs text-neutral-600 dark:text-neutral-400">
          No spam. We only message you about 1-Tap.
        </p>
      </div>
    </form>
  );
}
