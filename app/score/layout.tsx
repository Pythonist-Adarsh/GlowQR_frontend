import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Free Google Business Health Score | GlowQR',
  description:
    'Check your Google Business Profile score for free. Compare your rating, review count, and AI search visibility against local competitors.',
  alternates: {
    canonical: 'https://www.glowqr.com/score',
  },
};

export default function ScoreLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
