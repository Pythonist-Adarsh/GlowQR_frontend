'use client'

import { motion } from 'framer-motion'
import { fadeUp, staggerContainer } from '@/lib/animations'

const sharedPremiumFeatures = [
  '3 review suggestions per scan',
  'Logo embedded in QR code',
  'Full AR experience (particles + float)',
  'AI problem detection dashboard (spots recurring issues, never blocks reviews)',
  'Scan heatmap (when customers visit)',
  'Category ratings (Food/Service/Atmosphere)',
  'Actionable weekly insights',
]

const plans = [
  {
    id: '1-year',
    name: 'Premium – 1 Year',
    price: '₹2,000',
    validity: '365 days validity · One-time payment',
    desc: 'All Premium features + NFC + QR card',
    features: [
      ...sharedPremiumFeatures,
      'NFC + QR card included',
    ],
    highlighted: false,
    cta: 'Get 1-Year Premium →',
  },
  {
    id: '2-year',
    name: 'Premium – 2 Years',
    price: '₹3,000',
    validity: '730 days validity · One-time payment',
    desc: 'All Premium features + NFC + QR card (valid for 2 years)',
    savingsBadge: 'Save ₹1,000',
    perYearText: 'Just ₹1,500/year',
    features: [
      ...sharedPremiumFeatures,
      'NFC + QR card included (card valid for 2 years)',
    ],
    highlighted: true,
    badge: 'Most Popular',
    cta: 'Get 2-Year Premium →',
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="border-b border-[var(--border-default)] py-20 md:py-28 bg-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-display text-3xl font-bold md:text-4xl text-gray-900">
            No monthly charges. Pay once.
          </h2>
          <p className="mt-4 text-gray-600 md:text-lg">
            One-time payment with NFC + QR card included. No auto-renewal.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="mt-14 grid gap-8 lg:grid-cols-2 max-w-4xl mx-auto"
        >
          {plans.map((plan) => (
            <motion.div
              key={plan.id}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              className={`relative flex flex-col rounded-2xl border p-8 backdrop-blur-md ${
                plan.highlighted
                  ? 'border-2 border-slate-900 bg-white shadow-xl ring-4 ring-slate-900/5'
                  : 'border-gray-200 bg-gray-50/50'
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-1 text-xs font-bold text-white shadow-md">
                  {plan.badge}
                </span>
              )}

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-gray-900">{plan.name}</h3>
                  <p className="mt-2 text-sm text-gray-600">{plan.desc}</p>
                </div>
                {plan.savingsBadge && (
                  <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                    {plan.savingsBadge}
                  </span>
                )}
              </div>

              <div className="mt-6 flex flex-col">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-4xl font-bold text-gray-900">{plan.price}</span>
                  <span className="text-sm font-medium text-gray-500">one-time</span>
                </div>
                <span className="text-xs font-medium text-gray-500 mt-1.5">{plan.validity}</span>
                {plan.perYearText && (
                  <span className="text-xs font-bold text-emerald-600 mt-1">{plan.perYearText}</span>
                )}
              </div>

              <ul className="mt-8 flex-1 space-y-3 text-sm text-gray-600">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="text-[#1D9E75]">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                className={`mt-10 w-full rounded-xl py-4 font-bold transition-all active:scale-[0.98] ${
                  plan.highlighted
                    ? 'bg-slate-900 text-white shadow-xl hover:bg-slate-800'
                    : 'bg-white text-slate-900 border-2 border-slate-200 shadow-sm hover:border-slate-300'
                }`}
                onClick={() => {
                  window.location.href = `/register?plan=premium&billing=${plan.id}`
                }}
              >
                {plan.cta}
              </button>
            </motion.div>
          ))}
        </motion.div>

        <div className="mt-8 text-center">
          <a
            href="/register"
            className="text-sm font-semibold text-gray-700 hover:text-gray-900 underline underline-offset-4"
          >
            Want to test first? Start your 3-day free trial (no card needed) →
          </a>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-6 text-center text-sm font-medium text-gray-500"
        >
          💳 Secure Payments via Cashfree · Instant Activation · No Auto-Renewal
        </motion.p>
      </div>
    </section>
  )
}
