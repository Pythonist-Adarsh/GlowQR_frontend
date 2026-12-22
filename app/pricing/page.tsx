import { Metadata } from 'next'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { Footer } from '@/components/landing/Footer'
import { Pricing } from '@/components/landing/Pricing'
import { CheckCircle2 } from 'lucide-react'

export const metadata: Metadata = {
  title: 'GlowQR Pricing: 3-Day Free Trial and One-Time Premium Plans',
  description: 'No monthly charges. Pay once. Start with a 3-day free trial, then choose Premium – 1 Year at ₹2,000 (365 days) or Premium – 2 Years at ₹3,000 (730 days), including NFC + QR card.',
  alternates: {
    canonical: 'https://www.glowqr.com/pricing',
  },
  openGraph: {
    title: 'GlowQR Pricing: 3-Day Free Trial and One-Time Premium Plans',
    description: 'No monthly charges. Pay once. Start with a 3-day free trial, then choose Premium – 1 Year at ₹2,000 (365 days) or Premium – 2 Years at ₹3,000 (730 days), including NFC + QR card.',
  }
}

const softwareAppSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "GlowQR",
  "applicationCategory": "BusinessApplication",
  "offers": [
    {
      "@type": "Offer",
      "name": "Free Trial",
      "price": "0",
      "priceCurrency": "INR"
    },
    {
      "@type": "Offer",
      "name": "Premium – 1 Year",
      "price": "2000",
      "priceCurrency": "INR",
      "description": "One-time payment for 365 days, includes NFC + QR card"
    },
    {
      "@type": "Offer",
      "name": "Premium – 2 Years",
      "price": "3000",
      "priceCurrency": "INR",
      "description": "One-time payment for 730 days, includes NFC + QR card"
    }
  ]
}

export default function PricingPage() {
  const trustStatements = [
    "AI review generation included in every plan — no hidden upgrade, no asterisk",
    "One-time payment with NFC + QR card included — no monthly charges",
    "No auto-renewal — renew only when you want to"
  ];

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <LandingNavbar forceScrolled={true} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }} />
      <main className="flex-1 pt-24 pb-12">
        <Pricing />
        
        {/* Trust Statements Enhancement */}
        <div className="max-w-4xl mx-auto px-6 pb-20 mt-8">
          <div className="bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded-3xl p-8 md:p-10 shadow-sm">
            <h2 className="text-2xl font-bold mb-8 text-center text-[var(--text-primary)]">No surprises. Just results.</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {trustStatements.map((statement, idx) => (
                <div key={idx} className="flex flex-col items-center text-center gap-3">
                  <div className="shrink-0 bg-[#1A8A3C]/12 p-3 rounded-full text-[#1A8A3C] dark:text-[#28b856]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-[var(--text-secondary)] leading-relaxed">
                    {statement}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
