import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { Footer } from '@/components/landing/Footer'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy | GlowQR',
  description: 'Review GlowQR\'s Privacy Policy. Learn how we securely collect, use, and protect your data while you grow your Google reviews with our platform.',
  alternates: {
    canonical: 'https://www.glowqr.com/privacy',
  },
  openGraph: {
    title: 'Privacy Policy | GlowQR',
    description: 'Review GlowQR\'s Privacy Policy. Learn how we securely collect, use, and protect your data while you grow your Google reviews with our platform.',
  }
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col font-sans bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <LandingNavbar forceScrolled={true} />
      <main className="flex-1 mx-auto max-w-4xl px-4 py-32 sm:px-6 lg:px-8 w-full">
        <h1 className="font-display text-4xl font-bold mb-8">Privacy Policy</h1>
        <div className="prose prose-invert max-w-none text-[var(--text-primary)]">
          <p>Last updated: 30 November 2026</p>

          <h2 className="text-[var(--text-primary)]">1. Who we are</h2>
          <p>GlowQR (glowqr.com) is operated by Adarsh, Lucknow, Uttar Pradesh, India. GlowQR helps local businesses collect Google reviews from their customers using QR codes.</p>

          <h2 className="text-[var(--text-primary)]">2. How GlowQR helps customers write reviews</h2>
          <p>When a customer scans a business&apos;s QR code, GlowQR helps them put their own experience into words easily and clearly. The customer chooses their star rating and picks the items or services they used. GlowQR then suggests a draft based on the business&apos;s actual services, so the review is specific and useful to future customers and helps the business understand what it does well. The customer can edit the draft freely and posts on Google in their own words. GlowQR does not post reviews on anyone&apos;s behalf, does not block or filter reviews, and is not affiliated with Google.</p>

          <h2 className="text-[var(--text-primary)]">3. Information we collect</h2>
          <p>a) Business owners: name, email, phone number, business name, category, city/locality, Google Business Profile details, logo and menu items you add.</p>
          <p>b) Customers who scan a QR code: the rating and options they select, the language or tone they choose, the review text drafted or edited on the page, and scan date and time. Customers do not need to create an account.</p>
          <p>c) Payments: processed by Cashfree. We receive the transaction ID, amount and payment status. We do not store card, UPI or bank details.</p>
          <p>d) Usage and campaign data: pages visited and device/browser information through Google Analytics (GA4), and campaign details such as UTM parameters, click IDs and the referring site, which are saved in your browser for up to 30 days to understand where visitors come from. Details such as email, phone and name are not sent to analytics.</p>
          <p>e) Early Access Program (GlowQR 1-Tap): we collect your name, business name, WhatsApp number, email, and consent timestamp so we can contact you on WhatsApp and email about GlowQR 1-Tap.</p>

          <h2 className="text-[var(--text-primary)]">4. Why we use it</h2>
          <ul>
            <li>To generate review suggestions and show scan analytics and weekly insights</li>
            <li>To compute GMB health and AI visibility scores</li>
            <li>To verify payments and manage subscriptions</li>
            <li>To send service emails (via Resend)</li>
            <li>To keep the service secure and improve it</li>
          </ul>

          <h2 className="text-[var(--text-primary)]">5. Who we share it with</h2>
          <p>We do not sell your data. We share limited data only with service providers who help us run GlowQR: Groq and DeepInfra (AI text generation), Google (Places API, Gemini and Google Analytics), OpenAI (AI visibility checks), Cashfree (payments), Resend (email), Supabase (database), Render and Vercel (hosting). Some of these providers process data outside India. We share only what is needed for the task.</p>

          <h2 className="text-[var(--text-primary)]">6. Security and retention</h2>
          <p>We use access controls, encrypted connections (HTTPS) and managed databases to protect data. We keep account data while your account is active and delete or anonymise it within a reasonable time after you ask us to, unless the law requires us to keep it.</p>

          <h2 className="text-[var(--text-primary)]">7. Cookies and analytics</h2>
          <p>We use Google Analytics (GA4) and store campaign details in your browser (localStorage) as described above. You can block cookies and clear site data in your browser settings.</p>

          <h2 className="text-[var(--text-primary)]">8. Your rights</h2>
          <p>You can ask to access, correct or delete your data, or withdraw consent, by emailing hello@glowqr.com. Customers who scanned a QR code can write to us too, and we will help or direct the request to the business concerned.</p>

          <h2 className="text-[var(--text-primary)]">9. Contact</h2>
          <p>For privacy questions or complaints, email hello@glowqr.com. We acknowledge messages within 48 hours and aim to resolve complaints within 30 days.</p>

          <h2 className="text-[var(--text-primary)]">10. Changes</h2>
          <p>We may update this policy. The date at the top shows the latest version. For significant changes we will inform account holders by email.</p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
