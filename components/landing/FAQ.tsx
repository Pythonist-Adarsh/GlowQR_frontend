'use client'

import * as Accordion from '@radix-ui/react-accordion'
import { motion } from 'framer-motion'
import { ChevronDown } from './icons'
import { fadeUp } from '@/lib/animations'

const faqs = [
  {
    q: 'Do my customers need to download an app?',
    a: 'No. Customers simply scan the QR code with their phone camera — no app, no login, no signup. They land directly on a page that helps them write and post a Google review in under a minute.',
  },
  {
    q: 'How are AI drafts kept genuine?',
    a: 'The customer chooses their own star rating and visit details before any draft appears. They can edit the suggestion freely and post on Google in their own words, so every review reflects their real experience.',
  },
  {
    q: 'Does GlowQR filter or hide negative reviews?',
    a: "No. Every customer gets the same Google review link regardless of rating. We never hide, delay, or block any review. Low ratings simply notify the business owner so they can respond and improve. GlowQR follows Google's review policies: no incentives, no review gating, and customers choose what to post.",
  },
  {
    q: 'What do I see on my dashboard?',
    a: 'You get a simple dashboard showing total scans, reviews generated, conversion rate, and trends over time — so you know exactly how GlowQR is performing for your business, no technical setup needed.',
  },
  {
    q: 'How long does it take to set up?',
    a: 'Under 5 minutes. Add your business details and menu/services once, we generate your QR code and print-ready card, and you\'re live — no developer or technical help required.',
  },
  {
    q: 'Are there any monthly charges or auto-renewal?',
    a: 'No. GlowQR has no monthly charges and no auto-renewal. You pay once for either 1 Year (₹2,000 for 365 days) or 2 Years (₹3,000 for 730 days), and your NFC + QR card is included.',
  },
]

export function FAQ() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.a
      }
    }))
  };

  return (
    <section id="faq" className="py-20 md:py-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
          className="text-center"
        >
          <h2 className="font-display text-3xl font-bold md:text-4xl">FAQs.</h2>
          <p className="mt-4 text-[var(--text-secondary)]">
            Straight answers — reach out if you need anything deeper.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mt-12"
        >
          <Accordion.Root type="single" collapsible className="space-y-3">
            {faqs.map((item, i) => (
              <Accordion.Item
                key={item.q}
                value={`item-${i}`}
                className="overflow-hidden rounded-xl border border-[var(--border-card)] bg-[var(--bg-card)] backdrop-blur-md"
              >
                <Accordion.Header>
                  <Accordion.Trigger className="faq-trigger group">
                    <span>{item.q}</span>
                    <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden">
                  <div className="faq-content">{item.a}</div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </motion.div>
      </div>
    </section>
  )
}
