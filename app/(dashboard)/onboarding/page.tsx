import type { Metadata } from 'next'
import OnboardingWizard from '@/components/onboarding/OnboardingWizard'

export const metadata: Metadata = {
  title: 'Set up your Business — GlowQR',
  description: 'Complete your business profile to get started with GlowQR.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function OnboardingPage() {
  return <OnboardingWizard />
}
