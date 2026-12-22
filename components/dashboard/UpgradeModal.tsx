'use client';
import { toast } from 'react-hot-toast';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api-config';
import { load } from '@cashfreepayments/cashfree-js';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPlan?: 'premium';
}

const PLAN_OPTIONS = [
  {
    id: '1-year' as const,
    title: 'Premium – 1 Year',
    priceLabel: '₹2,000',
    subtitle: '365 days · One-time · NFC + QR card included',
  },
  {
    id: '2-year' as const,
    title: 'Premium – 2 Years',
    badge: 'Most Popular · Save ₹1,000',
    priceLabel: '₹3,000',
    subtitle: '730 days · Just ₹1,500/year · NFC + QR card included',
  },
];

export function UpgradeModal({ isOpen, onClose }: UpgradeModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<'1-year' | '2-year'>('2-year');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const storedBilling = localStorage.getItem('glowqr_intended_billing');
      if (storedBilling === '1-year' || storedBilling === '2-year') {
        setSelectedPlanId(storedBilling);
      } else {
        setSelectedPlanId('2-year');
      }
      setLoading(false);
      setError(null);
    }
  }, [isOpen]);

  const handleContinueToPayment = async () => {
    setLoading(true);
    setError(null);
    try {
      const accessToken = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/renewal/cashfree/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {})
        },
        body: JSON.stringify({
          plan_id: selectedPlanId,
          request_type: 'upgrade'
        })
      });
      
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const message =
          typeof errData?.detail === 'string'
            ? errData.detail
            : 'Failed to initiate payment. Please try again.';
        throw new Error(message);
      }
      
      const data = await res.json();
      
      const cashfree = await load({
        mode: process.env.NEXT_PUBLIC_CASHFREE_MODE === 'sandbox' ? 'sandbox' : 'production',
      });
      
      cashfree.checkout({
        paymentSessionId: data.payment_session_id
      });
      
    } catch (err: unknown) {
      console.error(err);
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'Failed to initiate payment. Please try again.';
      setError(message);
      toast.error(message);
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden relative"
          >
            <button 
              onClick={onClose}
              disabled={loading}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-8">
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">Upgrade to Premium</h2>
                  <p className="text-sm text-slate-600 mt-1">No monthly charges. Pay once.</p>
                </div>

                <div className="space-y-3">
                  {PLAN_OPTIONS.map((opt) => (
                    <div
                      key={opt.id}
                      onClick={() => !loading && setSelectedPlanId(opt.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all relative ${
                        selectedPlanId === opt.id
                          ? 'border-[#1A8A3C] bg-neutral-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {opt.badge && (
                        <span className="inline-block mb-1.5 text-[10px] font-bold uppercase tracking-wider bg-[#1A8A3C]/12 text-[#1A8A3C] px-2.5 py-0.5 rounded-full">
                          {opt.badge}
                        </span>
                      )}
                      <div className="flex justify-between items-center gap-3">
                        <div>
                          <span className="font-bold text-slate-900 block">{opt.title}</span>
                          <span className="text-xs text-slate-600">{opt.subtitle}</span>
                        </div>
                        <span className="font-bold text-lg text-slate-900 shrink-0">{opt.priceLabel}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {error && (
                  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-red-700">
                    {error}
                  </div>
                )}

                <button 
                  onClick={handleContinueToPayment}
                  disabled={loading}
                  className="w-full py-4 bg-[#1A8A3C] text-white rounded-xl font-bold hover:bg-[#157332] transition-colors disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? 'Processing...' : 'Pay Securely →'}
                </button>
                <p className="text-center text-xs text-slate-500 font-medium">Secured by Cashfree Payments · One-time payment</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
