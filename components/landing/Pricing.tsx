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
  'NFC + QR card included',
]

const plans = [
  {
    id: '1-year',
    name: 'Premium – 1 Year',
    price: '₹2,000',
    validity: '365 days validity · One-time payment',
    desc: 'All Premium features + NFC + QR card',
    features: sharedPremiumFeatures,
    highlighted: false,
    cta: 'Get 1-Year Premium →',
  },
  {
    id: '2-year',
    name: 'Premium – 2 Years',
    price: '₹3,000',
    validity: '730 days validity · One-time payment',
    desc: 'All Premium features + NFC + QR card',
    savingsBadge: 'Save ₹1,000',
    perYearText: 'Just ₹1,500/year',
    features: sharedPremiumFeatures,
    highlighted: true,
    badge: 'Most Popular',
    cta: 'Get 2-Year Premium →',
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="border-b border-[var(--border-default)] py-20 md:py-28 bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-display text-3xl font-bold md:text-4xl text-[var(--text-primary)]">
            No monthly charges. Pay once.
          </h2>
          <p className="mt-4 text-[var(--text-secondary)] md:text-lg">
            One-time payment with NFC + QR card included.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="mt-14 grid gap-8 md:grid-cols-2 max-w-4xl mx-auto"
        >
          {plans.map((plan) => (
            <motion.div
              key={plan.id}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              className={`relative flex flex-col rounded-2xl border p-6 sm:p-8 backdrop-blur-md ${
                plan.highlighted
                  ? 'border-2 border-[#1A8A3C] bg-[var(--bg-card)] shadow-xl ring-4 ring-[#1A8A3C]/10'
                  : 'border-[var(--border-card)] bg-[var(--bg-card)] shadow-sm'
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#1A8A3C] px-4 py-1 text-xs font-bold text-white shadow-md whitespace-nowrap">
                  {plan.badge}
                </span>
              )}

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] whitespace-nowrap">{plan.name}</h3>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{plan.desc}</p>
                </div>
                {plan.savingsBadge && (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#1A8A3C]/12 px-3 py-1 text-xs font-bold text-[#1A8A3C] dark:text-[#28b856]">
                    {plan.savingsBadge}
                  </span>
                )}
              </div>

              <div className="mt-6 flex flex-col">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-4xl font-bold text-[var(--text-primary)]">{plan.price}</span>
                  <span className="text-sm font-medium text-[var(--text-tertiary)]">one-time</span>
                </div>
                <span className="text-xs font-medium text-[var(--text-secondary)] mt-1.5">{plan.validity}</span>
                {plan.perYearText && (
                  <span className="text-xs font-bold text-[#1A8A3C] dark:text-[#28b856] mt-1">{plan.perYearText}</span>
                )}
              </div>

              <ul className="mt-8 flex-1 space-y-3 text-sm text-[var(--text-secondary)]">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <span className="text-[#1A8A3C] dark:text-[#28b856] font-bold shrink-0">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`mt-10 w-full rounded-xl py-4 font-bold transition-all active:scale-[0.98] cursor-pointer ${
                  plan.highlighted
                    ? 'bg-[#1A8A3C] text-white border-2 border-transparent shadow-xl shadow-[#1A8A3C]/20 hover:bg-[#157332]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border-2 border-[var(--border-card)] shadow-sm hover:border-[#1A8A3C]/50'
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
            className="text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline underline-offset-4"
          >
            Want to test first? Start your 3-day free trial (no card needed) →
          </a>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-6 text-center text-sm font-medium text-[var(--text-tertiary)]"
        >
          💳 Secure Payments via Cashfree · Instant Activation
        </motion.p>
      </div>
    </section>
  )
}
