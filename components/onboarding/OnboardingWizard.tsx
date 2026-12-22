'use client';

import { useState, useCallback, useMemo, memo, useEffect, Suspense, lazy, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { trackEvent, getStoredUTMs } from '@/lib/analytics'
import { 
  Building2, 
  MapPin, 
  ChevronRight, 
  UploadCloud, 
  Sparkles, 
  ArrowRight,
  Info,
  AlertTriangle,
  CheckCircle2,
  Utensils,
  Coffee,
  Croissant,
  GlassWater,
  ShoppingBag,
  Hotel,
  Dumbbell,
  Stethoscope,
  GraduationCap,
  Layout,
  QrCode,
  Download,
  Printer,
  Link as LinkIcon,
  Bell,
  RefreshCw,
  Search,
  Camera,
  Trash2,
  X,
  Plus,
  Star,
  Flame,
  ChefHat,
  Heart,
  PlayCircle,
  FileText,
  Gem,
  Tag,
  Flower2,
  Scissors,
  HeartPulse,
  ShoppingCart,
  Smile,
  LayoutGrid
} from 'lucide-react'

const IconByName = ({ name, className }: { name: string, className?: string }) => {
  switch (name) {
    case 'Utensils': return <Utensils className={className} />;
    case 'Coffee': return <Coffee className={className} />;
    case 'Croissant': return <Croissant className={className} />;
    case 'GlassWater': return <GlassWater className={className} />;
    case 'ShoppingBag': return <ShoppingBag className={className} />;
    case 'ShoppingCart': return <ShoppingCart className={className} />;
    case 'Hotel': return <Hotel className={className} />;
    case 'Dumbbell': return <Dumbbell className={className} />;
    case 'Stethoscope': return <Stethoscope className={className} />;
    case 'GraduationCap': return <GraduationCap className={className} />;
    case 'Sparkles': return <Sparkles className={className} />;
    case 'Star': return <Star className={className} />;
    case 'Flame': return <Flame className={className} />;
    case 'ChefHat': return <ChefHat className={className} />;
    case 'Heart': return <Heart className={className} />;
    case 'FileText': return <FileText className={className} />;
    case 'Building2': return <Building2 className={className} />;
    case 'Gem': return <Gem className={className} />;
    case 'Tag': return <Tag className={className} />;
    case 'Flower2': return <Flower2 className={className} />;
    case 'Scissors': return <Scissors className={className} />;
    case 'HeartPulse': return <HeartPulse className={className} />;
    case 'Smile': return <Smile className={className} />;
    case 'LayoutGrid': return <LayoutGrid className={className} />;
    default: return <Layout className={className} />;
  }
}
import Image from 'next/image'
import { GlowLogo } from '@/components/GlowLogo'
// qr-code-styling will be dynamically imported for client-side rendering

const ReviewPageOrchestrator = lazy(() => import('@/components/review/ReviewPageOrchestrator').then(mod => ({ default: mod.ReviewPageOrchestrator })));
import { API_BASE_URL } from '@/lib/api-config';
import { getServicePresets, isNonFoodCategory, normalizeCategory } from '@/lib/categoryServices';
import { consumeOnboardingParams } from '@/lib/onboardingParams';
import { getBrandContrast, getThemeVariables } from '@/components/review/themeUtils';

const IS_ONBOARDING_V2 = process.env.NEXT_PUBLIC_ONBOARDING_V2 === 'true';

function normalizePhoneNumber(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (trimmed.startsWith('+91')) {
    return `+91${digits.slice(2)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91${digits.slice(2)}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

function getPhoneDigitCount(phone: string): number {
  const trimmed = (phone || '').trim();
  const digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+91')) {
    return digits.slice(2).length;
  }
  return digits.length;
}

// --- Design System Tokens (CSS Variables) ---
const STYLES = `
  :root {
    --color-bg-primary: #ffffff;
    --color-bg-secondary: #f8fafc;
    --color-brand-primary: #111111;
    --color-brand-accent: #333333;
    --color-text-primary: #0f172a;
    --color-text-secondary: #475569;
    --color-text-tertiary: #94a3b8;
    --color-border-default: #e2e8f0;
    --color-card-shadow: 0 10px 40px -10px rgba(0,0,0,0.08);
    --color-success-bg: #f8fafc;
    --color-warning-bg: #fff7ed;
    --color-info-bg: #eff6ff;
  }

  [data-theme='dark'] {
    --color-bg-primary: #0f172a;
    --color-bg-secondary: #1e293b;
    --color-text-primary: #f8fafc;
    --color-text-secondary: #94a3b8;
    --color-text-tertiary: #64748b;
    --color-border-default: #334155;
    --color-success-bg: rgba(17, 17, 17, 0.1);
    --color-warning-bg: rgba(245, 158, 11, 0.1);
    --color-info-bg: rgba(59, 130, 246, 0.1);
  }

  .glass-card {
    background: var(--color-bg-primary);
    border: 1px solid var(--color-border-default);
    box-shadow: var(--color-card-shadow);
  }

  .custom-scrollbar::-webkit-scrollbar { width: 5px; }
  .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
  .custom-scrollbar::-webkit-scrollbar-thumb { background: var(--color-border-default); border-radius: 10px; }
`

// --- UI Components ---

const Badge = ({ children, type = 'required' }: { children: string, type?: 'required' | 'optional' | 'production' }) => {
  const styles = {
    required: 'bg-red-500 text-white',
    optional: 'bg-slate-400 text-white',
    production: 'bg-amber-500 text-white'
  }
  return (
    <span className={`ml-2 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest ${styles[type]}`}>
      {children}
    </span>
  )
}

const InfoBox = ({ icon: Icon, title, description, variant = 'info' }: { icon: any, title: string, description: string, variant?: 'info' | 'warning' | 'success' }) => {
  const styles = {
    info: 'bg-[#eff6ff] text-blue-800 border-blue-100',
    warning: 'bg-[#fff7ed] text-amber-800 border-amber-100',
    success: 'bg-[#e1f5ee] text-emerald-800 border-emerald-100'
  }
  return (
    <div className={`p-4 rounded-2xl border flex gap-3 mb-6 ${styles[variant]}`}>
      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
      <div>
        <p className="text-xs font-bold mb-0.5">{title}</p>
        <p className="text-[11px] opacity-80 leading-relaxed">{description}</p>
      </div>
    </div>
  )
}

const InputField = ({ label, id, hint, warningHint, errorHint, inputRef, badge, optional, ...props }: any) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between">
      <label htmlFor={id} className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest">
        {label} {badge && <Badge type={badge}>{badge}</Badge>}
      </label>
    </div>
    <input 
      id={id}
      ref={inputRef}
      className={`w-full bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border rounded-xl px-4 py-3 text-sm outline-none transition-all placeholder:text-[var(--color-text-tertiary)] ${
        errorHint
          ? 'border-red-500 focus:border-red-500'
          : 'border-[var(--color-border-default)] focus:border-[var(--color-text-primary)]'
      }`}
      {...props} 
    />
    {errorHint && <p className="text-[11px] font-semibold text-red-600">{errorHint}</p>}
    {warningHint && <p className="text-[10px] font-medium text-amber-600">{warningHint}</p>}
    {hint && <p className="text-[9px] text-[var(--color-text-tertiary)] italic">{hint}</p>}
  </div>
)

const SectionHeader = ({ children }: { children: string }) => (
  <div className="flex items-center gap-4 py-6">
    <span className="text-[10px] font-black text-[var(--color-text-primary)] uppercase tracking-[0.2em] whitespace-nowrap">{children}</span>
    <div className="h-px bg-[var(--color-border-default)] w-full" />
  </div>
)

// --- Step Content Components ---

const WebsiteField = ({ data, updateData }: any) => (
  <InputField 
    label="Business Website" 
    badge="optional"
    value={data.website} 
    onChange={(e: any) => updateData({ website: e.target.value })} 
    placeholder="thevelvetlounge.com"
    hint="Use your homepage"
  />
);

const InstagramField = ({ data, updateData }: any) => (
  <InputField 
    label="Instagram Profile URL" 
    badge="optional"
    value={data.instagramUrl} 
    onChange={(e: any) => updateData({ instagramUrl: e.target.value })} 
    placeholder="https://instagram.com/yourbusiness"
    hint="Used to build follower relationships on premium plans"
  />
);

const SocialLinksFields = ({ data, updateData }: any) => (
  <>
    <WebsiteField data={data} updateData={updateData} />
    <InstagramField data={data} updateData={updateData} />
  </>
);

const Step1 = ({ data, updateData, mode = 'full' }: any) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mapsLink, setMapsLink] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupSuccess, setLookupSuccess] = useState(false);

  const handleLookup = async () => {
    const trimmed = mapsLink.trim();
    if (!trimmed) {
      setLookupError('Paste a Google Maps link first.');
      setLookupSuccess(false);
      return;
    }
    setLookingUp(true);
    setLookupError(null);
    setLookupSuccess(false);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE_URL}/api/onboarding/lookup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ url: trimmed }),
      });
      if (!res.ok) {
        setLookupError('Could not fetch details. You can fill the form manually below.');
        return;
      }
      const json = await res.json();
      if (!json.found) {
        setLookupError(json.reason || 'Could not find that business. Please fill the fields manually.');
        return;
      }
      const nextCat = json.category || data.category || 'restaurant';
      const nextCity = (json.city || data.city || '').trim();
      const rawArea = json.area !== undefined && json.area !== null ? String(json.area) : (data.area || '');
      const nextArea = nextCity && rawArea.trim().toLowerCase() === nextCity.toLowerCase() ? '' : rawArea;
      const nextPhone = json.phone ? normalizePhoneNumber(json.phone) : data.phone;
      updateData({
        name: json.name || data.name,
        googleReviewUrl: json.google_review_url || data.googleReviewUrl,
        placeId: json.place_id || data.placeId,
        currentRating: json.rating !== null && json.rating !== undefined ? json.rating : data.currentRating,
        reviewCount: json.review_count !== null && json.review_count !== undefined ? json.review_count : data.reviewCount,
        website: json.website || data.website,
        phone: nextPhone,
        address: json.address || data.address,
        city: nextCity,
        area: nextArea,
        category: nextCat,
        categoryLabel: nextCat === 'other' ? (json.suggested_label || data.categoryLabel || '') : '',
        businessType: json.suggested_business_type || (isNonFoodCategory(nextCat) ? 'service' : 'food'),
        categoryDetectedVersion: (data.categoryDetectedVersion || 0) + 1,
      });
      setLookupSuccess(true);
    } catch {
      setLookupError('Lookup failed. You can still enter your details manually below.');
    } finally {
      setLookingUp(false);
    }
  };

  return (
  <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
    <InfoBox 
      icon={Info} 
      title="Setup Overview" 
      description="Fields marked Required are needed before your QR goes live. Optional fields improve AI review quality." 
      variant="info"
    />
    <div className="space-y-6">
      <div className="p-4 rounded-2xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest">
            Paste Google Maps link <Badge type="optional">optional</Badge>
          </label>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={mapsLink}
            onChange={(e) => setMapsLink(e.target.value)}
            placeholder="https://maps.app.goo.gl/... or Google Maps URL"
            className="flex-1 bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] border border-[var(--color-border-default)] rounded-xl px-4 py-2.5 text-sm focus:border-[var(--color-text-primary)] outline-none transition-all placeholder:text-[var(--color-text-tertiary)]"
          />
          <button
            type="button"
            onClick={handleLookup}
            disabled={lookingUp}
            className="px-4 py-2.5 rounded-xl bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] text-xs font-bold hover:opacity-90 disabled:opacity-50 whitespace-nowrap flex items-center gap-1.5"
          >
            {lookingUp ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            {lookingUp ? 'Fetching...' : 'Fetch details'}
          </button>
        </div>
        {lookupError && (
          <p className="text-[11px] font-medium text-amber-600">{lookupError}</p>
        )}
        {lookupSuccess && (
          <p className="text-[11px] font-semibold text-emerald-600">
            Details prefilled from Google Maps — check these details below and on the next steps.
          </p>
        )}
      </div>

      <InputField 
        label="Business Name" 
        badge="required"
        value={data.name} 
        onChange={(e: any) => updateData({ name: e.target.value })} 
        placeholder="The Velvet Lounge"
        hint="Appears on customer review page and inside AI-generated reviews"
      />
      {mode === 'business' && (
        <WebsiteField data={data} updateData={updateData} />
      )}
      {mode === 'full' && (
        <>
          <InputField 
            label="Tagline / Welcome Message" 
            badge="optional"
            value={data.tagline} 
            onChange={(e: any) => updateData({ tagline: e.target.value })} 
            placeholder="Best brunch in town"
            hint="Used by AI as a keyword"
          />
          <SocialLinksFields data={data} updateData={updateData} />
        </>
      )}

      <SectionHeader>Google Review Setup</SectionHeader>
      
      <InputField 
        label="Google Review Link" 
        badge="required"
        value={data.googleReviewUrl} 
        onChange={(e: any) => updateData({ googleReviewUrl: e.target.value })} 
        placeholder="https://g.page/r/..."
        hint="Find this via Google Maps Share button"
      />

      <div className="border border-[var(--color-border-default)] rounded-2xl overflow-hidden bg-[var(--color-bg-secondary)]">
        <button
          type="button"
          onClick={() => setShowAdvanced(prev => !prev)}
          className="w-full px-4 py-3 flex items-center justify-between text-left hover:opacity-80 transition-opacity"
        >
          <span className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest flex items-center gap-2">
            Advanced (optional)
            {data.placeId && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px] font-bold normal-case tracking-normal">
                Auto-filled
              </span>
            )}
          </span>
          <ChevronRight className={`w-4 h-4 text-[var(--color-text-tertiary)] transition-transform ${showAdvanced ? 'rotate-90' : ''}`} />
        </button>
        {showAdvanced && (
          <div className="p-4 pt-2 space-y-4 border-t border-[var(--color-border-default)] bg-[var(--color-bg-primary)]">
            <InputField 
              label="Google Place ID" 
              badge="production"
              value={data.placeId} 
              onChange={(e: any) => updateData({ placeId: e.target.value })} 
              placeholder="ChIJ..."
              hint="Links your business to the Places API"
            />
            <div className="grid grid-cols-2 gap-4">
              <InputField 
                label="Current Rating" 
                badge="production"
                type="number"
                step="0.1"
                value={data.currentRating} 
                onChange={(e: any) => updateData({ currentRating: e.target.value })} 
                hint="Baseline rating"
              />
              <InputField 
                label="Review Count" 
                badge="production"
                type="number"
                value={data.reviewCount} 
                onChange={(e: any) => updateData({ reviewCount: e.target.value })} 
                hint="Baseline count"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
  );
}

const Step2 = ({ data, updateData, section = 'all' }: any) => {
  const themes = [
    { id: 'classic', name: 'Basic', price: 'Free', desc: 'Logo glow + smooth drag trails & bursts', bg: '#0a0a1a' },
    { id: 'premium', name: 'Premium', price: 'Pro', desc: '3D floating + typewriter note & mouse ripples', bg: '#06060F', badge: 'Popular' },
  ];
  const colors = ['#6C63FF', '#1a8a3c', '#E8474F', '#F59E0B', '#0EA5E9', '#EC4899', '#111111'];
  
  const planForPreview = (data.theme === 'classic' || data.theme === 'free') ? 'basic' : 'premium';
  const themeVars = useMemo(() => getThemeVariables(planForPreview, data.primaryColor || '#6C63FF'), [planForPreview, data.primaryColor]);
  const accentContrast = useMemo(() => getBrandContrast(themeVars['--accent'] || '#2F5FE0'), [themeVars]);
  const isDarkText = accentContrast.isDarkText;
  const phoneShortWarning = (data.phone || '').trim() && getPhoneDigitCount(data.phone) < 10
    ? 'Phone number has fewer than 10 digits — please check it.'
    : null;
  const showLocation = section === 'all' || section === 'location';
  const showBranding = section === 'all' || section === 'branding';

  return (
    <div className="flex flex-col md:flex-row gap-8 items-start">
      <div className="flex-1 space-y-6 w-full">
        {showLocation && (
          <>
            <InfoBox 
              icon={AlertTriangle} 
              title="SEO Optimization" 
              description="City and area are included in every AI-generated review for local SEO boost." 
              variant="warning"
            />
            <div className="grid grid-cols-2 gap-4">
              <InputField label="City" badge="required" value={data.city} onChange={(e: any) => updateData({ city: e.target.value })} placeholder="Mumbai" hint="e.g. Andheri West" />
              <InputField label="Area/Locality" badge="optional" value={data.area} onChange={(e: any) => updateData({ area: e.target.value })} placeholder="Hazratganj" />
            </div>
            <InputField label="Full Address" badge="optional" value={data.address} onChange={(e: any) => updateData({ address: e.target.value })} placeholder="12/45, Hazratganj Cross Roads" />
            
            <SectionHeader>Contact Details</SectionHeader>
            <div className="grid grid-cols-2 gap-4">
              <InputField
                label="Phone Number"
                badge="production"
                value={data.phone}
                onChange={(e: any) => updateData({ phone: e.target.value })}
                onBlur={() => updateData({ phone: normalizePhoneNumber(data.phone || '') })}
                warningHint={phoneShortWarning}
              />
              <InputField label="WhatsApp Number" badge="production" value={data.whatsapp} onChange={(e: any) => updateData({ whatsapp: e.target.value })} hint="For 1-hour nudge" />
            </div>
            <InputField label="Manager Email" badge="required" type="email" value={data.email} onChange={(e: any) => updateData({ email: e.target.value })} hint="For alerts & billing" />
          </>
        )}

        {showBranding && (
          <>
            <SectionHeader>Branding</SectionHeader>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest block mb-2">Business Logo</label>
                <input type="file" accept="image/*" onChange={e => {
                    if (e.target.files?.[0]) {
                      const reader = new FileReader();
                      reader.onload = (event) => updateData({ logo: event.target?.result as string });
                      reader.readAsDataURL(e.target.files[0]);
                    }
                  }} className="block w-full text-sm text-[var(--color-text-secondary)] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100" />
              </div>

              <div className="space-y-4">
                <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest block">Brand Color</label>
                <div className="flex flex-wrap gap-4 items-center">
                  {colors.map(c => (
                    <button 
                      key={c}
                      type="button"
                      onClick={() => updateData({ primaryColor: c })}
                      className={`w-8 h-8 rounded-full border-2 transition-all shrink-0 ${(data.primaryColor || '').toLowerCase() === c.toLowerCase() ? 'scale-125 border-[var(--color-text-primary)] shadow-lg' : 'border-transparent shadow-sm'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <div className="flex items-center gap-2 border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] rounded-lg p-1 px-2 shrink-0">
                    <span className="text-[10px] font-bold text-[var(--color-text-secondary)]">Custom</span>
                    <input 
                      type="color" 
                      value={data.primaryColor || '#6C63FF'} 
                      onChange={e => updateData({ primaryColor: e.target.value })} 
                      className="w-6 h-6 p-0 border-0 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-[var(--color-bg-secondary)] border border-[var(--color-border-default)] rounded-xl">
                <Info className="w-4 h-4 text-[var(--color-text-tertiary)] shrink-0" />
                <p className="text-[10px] text-[var(--color-text-secondary)] font-medium">Text color automatically adapts to: <strong className="text-[var(--color-text-primary)]">{isDarkText ? 'Black' : 'White'}</strong> based on your background.</p>
              </div>
              {accentContrast.isTooLight && (
                <div className="flex items-center gap-3 p-3 rounded-xl border border-amber-200 bg-[#fff7ed] text-amber-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <p className="text-[11px] font-medium leading-relaxed">
                    This brand color is quite light and may be hard to read on light backgrounds — consider picking a slightly darker shade.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      
      {/* Live Preview Panel */}
      {showBranding && (
        <div className="hidden md:flex w-[260px] shrink-0 flex-col sticky top-4">
          <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest block mb-3 text-center">Live Preview</label>
          <div 
            className="w-full border border-[var(--color-border-default)] rounded-[2rem] overflow-hidden relative shadow-2xl h-[480px] flex flex-col items-center justify-center transition-colors duration-300" 
            style={{ ...(themeVars as any), backgroundColor: 'var(--bg-primary)' }}
          >
            <div className="relative z-10 w-full flex flex-col items-center p-6 text-center">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-colors duration-300" style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold transition-colors duration-300 mb-2 leading-tight" style={{ color: 'var(--text-primary)' }}>Share your experience</h3>
              <p className="text-xs transition-colors duration-300 mb-6 italic font-medium" style={{ color: 'var(--accent)' }}>{data.tagline || 'Best service in town'}</p>
              <button className="w-full py-3 rounded-xl font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition-colors duration-300" style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)', boxShadow: '0 4px 14px var(--accent-glow)' }}>
                Get Started <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const Step3 = ({ data, updateData }: any) => {
  const categories = [
    { id: 'restaurant', name: 'Restaurant', icon: 'Utensils', enabled: true },
    { id: 'cafe', name: 'Cafe / Coffee Shop', icon: 'Coffee', enabled: true },
    { id: 'fastfood', name: "Fast Food / QSR", icon: 'Flame', enabled: true },
    { id: 'bar', name: 'Bar / Lounge', icon: 'GlassWater', enabled: true },
    { id: 'bakery', name: 'Bakery / Dessert Shop', icon: 'Croissant', enabled: true },
    { id: 'foodcourt', name: 'Food Court', icon: 'Store', enabled: true },
    { id: 'finedining', name: 'Fine Dining', icon: 'ChefHat', enabled: false },
    { id: 'foodtruck', name: 'Food Truck', icon: 'Utensils', enabled: false },
    { id: 'cloudkitchen', name: 'Cloud Kitchen', icon: 'Utensils', enabled: false },
    { id: 'jewellery', name: 'Bridal & Festive Jewellery', icon: 'Gem', enabled: true },
    { id: 'tax / ca firm', name: 'Tax / CA Firm', icon: 'FileText', enabled: true },
    { id: 'education', name: 'Education', icon: 'GraduationCap', enabled: true },
    { id: 'hotel', name: 'Hotel', icon: 'Hotel', enabled: true },
    { id: 'spa', name: 'Spa', icon: 'Flower2', enabled: true },
    { id: 'salon', name: 'Salon', icon: 'Scissors', enabled: true },
    { id: 'retail', name: 'Retail', icon: 'Tag', enabled: true },
    { id: 'gym', name: 'Gym', icon: 'Dumbbell', enabled: true },
    { id: 'medical', name: 'Medical', icon: 'HeartPulse', enabled: true },
    { id: 'real_estate', name: 'Real Estate', icon: 'Building2', enabled: true },
    { id: 'doctor clinic', name: 'Doctor Clinic', icon: 'Stethoscope', enabled: true },
    { id: 'grocery/general retail', name: 'Grocery/Retail', icon: 'ShoppingCart', enabled: true },
    { id: 'dental clinic', name: 'Dental Clinic', icon: 'Smile', enabled: true },
    { id: 'other', name: 'Other', icon: 'LayoutGrid', enabled: true },
  ];

  const visibleCategories = categories.filter(cat => cat.enabled);
  const matchedCat =
    visibleCategories.find(c => c.id === data.category) ||
    visibleCategories.find(c => c.id === normalizeCategory(data.category)) ||
    null;
  const hasDetected = (data.categoryDetectedVersion || 0) > 0 && Boolean(matchedCat);
  const [showGrid, setShowGrid] = useState(!hasDetected);

  useEffect(() => {
    if ((data.categoryDetectedVersion || 0) > 0 && matchedCat) {
      setShowGrid(false);
    }
  }, [data.categoryDetectedVersion]);

  return (
    <div className="space-y-6">
      {!showGrid && matchedCat ? (
        <div className="flex items-center justify-between px-4 py-3 rounded-2xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]">
          <div className="flex items-center gap-2.5 text-sm font-bold text-[var(--color-text-primary)]">
            <IconByName name={matchedCat.icon} className="w-4 h-4 text-[var(--color-text-secondary)]" />
            <span>
              Detected: {matchedCat.id === 'other' && data.categoryLabel ? data.categoryLabel : matchedCat.name}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowGrid(true)}
            className="text-xs font-bold text-[var(--color-text-primary)] underline underline-offset-4 hover:opacity-80"
          >
            Change
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-1">
          {visibleCategories.map(cat => (
            <button 
              key={cat.id}
              type="button"
              onClick={() => {
                if (cat.id === 'other') {
                  updateData({
                    category: 'other',
                    businessType: data.businessType || 'service',
                  });
                } else {
                  updateData({
                    category: cat.id,
                    categoryLabel: '',
                    businessType: isNonFoodCategory(cat.id) ? 'service' : 'food',
                  });
                }
              }}
              className={`relative flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all overflow-hidden ${data.category === cat.id ? 'border-[var(--color-text-primary)] bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] shadow-sm' : 'border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] hover:border-[var(--color-text-tertiary)]'}`}
            >
              <span className="mb-2"><IconByName name={cat.icon} className="w-6 h-6" /></span>
              <span className="text-[9px] font-black uppercase tracking-widest text-center">{cat.name}</span>
            </button>
          ))}
        </div>
      )}

      {data.category === 'other' && (
        <div className="p-5 rounded-2xl border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] space-y-4">
          <InputField
            label="Your business type"
            badge="optional"
            value={data.categoryLabel || ''}
            onChange={(e: any) => updateData({ categoryLabel: e.target.value })}
            placeholder="e.g. Yoga Studio, Pet Grooming, Car Wash"
            hint="Helps tailor review wording to your business"
          />
          <div className="space-y-2">
            <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest block">
              Do you serve a menu or services?
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'food', label: 'Menu (Food & Drinks)' },
                { id: 'service', label: 'Services' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateData({ businessType: opt.id })}
                  className={`py-3 px-4 rounded-xl border-2 text-xs font-bold transition-all ${
                    (data.businessType || 'service') === opt.id
                      ? 'border-[var(--color-text-primary)] bg-[var(--color-bg-primary)] text-[var(--color-text-primary)]'
                      : 'border-[var(--color-border-default)] bg-[var(--color-bg-primary)]/60 text-[var(--color-text-secondary)] hover:border-[var(--color-text-tertiary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const Step4 = ({ data, updateData, onSkip, hideSectionHeader = false }: any) => {
  const [parsing, setParsing] = useState(false);
  const [currentFileParsing, setCurrentFileParsing] = useState<{ name: string; size: string; isPdf: boolean } | null>(null);
  const [uploadHistory, setUploadHistory] = useState<{ id: string; name: string; size: string; type: string; extractedData: any }[]>([]);
  const [newService, setNewService] = useState("");
  
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const recalculateAndMerge = (history: any[]) => {
    const finalCategories: any[] = [];
    const sigSet = new Set<string>();
    const highSet = new Set<string>();

    if (data.signatureDish) {
      data.signatureDish.split('\n').forEach((s: string) => {
        if (s.trim()) sigSet.add(s.trim().toLowerCase());
      });
    }
    if (data.highlightDishes) {
      data.highlightDishes.split('\n').forEach((s: string) => {
        if (s.trim()) highSet.add(s.trim().toLowerCase());
      });
    }

    const finalSignatures: string[] = data.signatureDish ? data.signatureDish.split('\n').filter(Boolean) : [];
    const finalHighlights: string[] = data.highlightDishes ? data.highlightDishes.split('\n').filter(Boolean) : [];

    history.forEach(item => {
      const ext = item.extractedData;
      if (!ext) return;

      if (ext.signatureDish && ext.signatureDish.toLowerCase() !== 'sample signature') {
        ext.signatureDish.split('\n').forEach((s: string) => {
          if (s.trim() && !sigSet.has(s.trim().toLowerCase())) {
            sigSet.add(s.trim().toLowerCase());
            finalSignatures.push(s.trim());
          }
        });
      }

      if (ext.highlightDishes && ext.highlightDishes.toLowerCase() !== 'sample dish') {
        ext.highlightDishes.split('\n').forEach((s: string) => {
          if (s.trim() && !highSet.has(s.trim().toLowerCase())) {
            highSet.add(s.trim().toLowerCase());
            finalHighlights.push(s.trim());
          }
        });
      }

      const cats = ext.menuCategories || [];
      cats.forEach((cat: any) => {
        const catName = cat.category?.trim();
        if (!catName) return;
        
        let existingCat = finalCategories.find(c => c.category.toLowerCase() === catName.toLowerCase());
        if (!existingCat) {
          existingCat = { category: catName, items: [] };
          finalCategories.push(existingCat);
        }

        const items = cat.items || [];
        items.forEach((i: any) => {
          const itemName = i.name?.trim();
          if (!itemName) return;
          
          if (!existingCat.items.find((ei: any) => ei.name.toLowerCase() === itemName.toLowerCase())) {
            existingCat.items.push(i);
          }
        });
      });
    });

    updateData({
      menuCategories: finalCategories,
      signatureDish: finalSignatures.join('\n'),
      highlightDishes: finalHighlights.join('\n')
    });
  };

  const handleFileUpload = async (file: File, type: string, isPdf: boolean) => {
    setCurrentFileParsing({
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
      isPdf
    });
    setParsing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const res = await fetch(`${API_BASE_URL}/api/onboarding/extract-menu`, {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        const extractedData = await res.json();
        if (extractedData.error) {
          alert("AI Extraction Failed: " + extractedData.error);
        } else {
          const newHistory = [...uploadHistory, {
            id: Date.now().toString(),
            name: file.name,
            size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
            type,
            extractedData
          }];
          setUploadHistory(newHistory);
          recalculateAndMerge(newHistory);
        }
      } else {
        alert("Server error during extraction.");
      }
    } catch (err) {
      console.error("Failed to extract menu", err);
      alert("Network error during extraction.");
    } finally {
      setParsing(false);
      setCurrentFileParsing(null);
    }
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file, "PDF Document", true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file, "Menu Image", false);
  };

  const removeUpload = (id: string) => {
    const newHistory = uploadHistory.filter(item => item.id !== id);
    setUploadHistory(newHistory);
    recalculateAndMerge(newHistory);
  };

  const isTaxCategory = data.category === 'tax / ca firm';
  const isJewelleryCategory = data.category === 'jewellery';
  const isEducationCategory = data.category === 'education';
  const isSalonCategory = data.category === 'salon';
  const isGymCategory = data.category === 'gym';
  const isRealEstateCategory = data.category === 'real_estate';
  const isDoctorClinicCategory = data.category === 'doctor clinic';
  const isGroceryCategory = data.category === 'grocery/general retail';
  const isDentalClinicCategory = data.category === 'dental clinic';
  const isServiceCategory = data.businessType
    ? data.businessType === 'service'
    : isNonFoodCategory(data.category);

  return (
    <div className="space-y-6">
      {!isServiceCategory && (
        <>
      <InfoBox 
        icon={CheckCircle2} 
        title="AI Magic Enabled" 
        description="Upload once — AI extracts all dish names, prices, and categories automatically." 
        variant="success"
      />

      {/* Hidden File Inputs */}
      <input 
        type="file" 
        ref={pdfInputRef} 
        accept="application/pdf" 
        className="hidden" 
        onChange={handlePdfUpload} 
      />
      <input 
        type="file" 
        ref={photoInputRef} 
        accept="image/*" 
        className="hidden" 
        onChange={handlePhotoUpload} 
      />

      <div className="grid grid-cols-2 gap-4">
        <button 
          type="button"
          onClick={() => pdfInputRef.current?.click()}
          className="p-8 border-2 border-dashed border-[var(--color-border-default)] rounded-3xl flex flex-col items-center justify-center gap-3 hover:border-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] transition-all group"
        >
          <div className="w-12 h-12 bg-[var(--color-bg-secondary)] rounded-2xl flex items-center justify-center group-hover:bg-[var(--color-bg-primary)] transition-colors">
            <Layout className="w-6 h-6 text-[var(--color-text-tertiary)] group-hover:text-[var(--color-text-primary)]" />
          </div>
          <span className="text-xs font-bold text-[var(--color-text-secondary)]">Upload PDF menu</span>
          <span className="text-[9px] text-[var(--color-text-tertiary)]">AI reads all pages · Max 10MB</span>
        </button>
        
        <button 
          type="button"
          onClick={() => photoInputRef.current?.click()}
          className="p-8 border-2 border-dashed border-[var(--color-border-default)] rounded-3xl flex flex-col items-center justify-center gap-3 hover:border-[var(--color-text-primary)] hover:bg-[var(--color-bg-secondary)] transition-all group"
        >
          <div className="w-12 h-12 bg-[var(--color-bg-secondary)] rounded-2xl flex items-center justify-center group-hover:bg-[var(--color-bg-primary)] transition-colors">
            <Camera className="w-6 h-6 text-[var(--color-text-tertiary)] group-hover:text-[var(--color-text-primary)]" />
          </div>
          <span className="text-xs font-bold text-[var(--color-text-secondary)]">Upload photo</span>
          <span className="text-[9px] text-[var(--color-text-tertiary)]">Works with handwritten menus too</span>
        </button>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onSkip}
          disabled={parsing}
          className="text-xs font-bold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] underline underline-offset-4 transition-colors disabled:opacity-50"
        >
          Skip menu upload →
        </button>
      </div>

      <AnimatePresence>
        {parsing && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="p-8 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-default)] flex flex-col items-center gap-4 text-center"
          >
            <RefreshCw className="w-8 h-8 text-[var(--color-text-primary)] animate-spin" />
            <div>
              <p className="text-sm font-bold text-[var(--color-text-primary)]">AI is reading your menu...</p>
              {currentFileParsing?.isPdf && <p className="text-xs text-[var(--color-text-primary)] mt-1 font-medium">Reading your menu, this may take a minute...</p>}
              <p className="text-[10px] text-[var(--color-text-tertiary)] mt-1">Reading: {currentFileParsing?.name} ({currentFileParsing?.size})</p>
            </div>
          </motion.div>
        )}
        
        {uploadHistory.length > 0 && !parsing && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest block">Upload History</label>
              {uploadHistory.map(item => (
                <div key={item.id} className="p-4 bg-[var(--color-bg-secondary)] border border-[var(--color-border-default)] rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center border border-emerald-100">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-[var(--color-text-primary)] truncate max-w-[200px]">{item.name}</p>
                      <p className="text-[9px] text-[var(--color-text-tertiary)]">{item.type} · {item.size}</p>
                    </div>
                  </div>
                  <button 
                    type="button" 
                    onClick={() => removeUpload(item.id)}
                    className="text-[9px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 px-3 py-1 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    Clear
                  </button>
                </div>
              ))}
            </div>

            <InfoBox 
              icon={CheckCircle2} 
              title="AI Extraction Success!" 
              description="Extracted and populated menu items and signature options dynamically. Your customer review suggestions are now fully personalized!" 
              variant="success"
            />
            
            {data.menuCategories && (
              <div className="bg-[var(--color-bg-primary)] rounded-2xl border border-[var(--color-border-default)] overflow-hidden shadow-sm mt-4">
                <div className="bg-[var(--color-bg-secondary)] px-4 py-3 border-b border-[var(--color-border-default)]">
                  <p className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest">Extracted Menu Structure</p>
                </div>
                <div className="p-4 space-y-6 max-h-64 overflow-y-auto custom-scrollbar">
                  {data.menuCategories.map((cat: any, idx: number) => (
                    <div key={idx}>
                      <h4 className="text-xs font-black text-[var(--color-text-primary)] uppercase tracking-wider mb-3 flex items-center gap-2">
                        {cat.category}
                        <div className="h-px bg-[var(--color-border-default)] flex-1" />
                      </h4>
                      <div className="space-y-2">
                        {cat.items.map((item: any) => (
                          <div key={item.id} className="flex items-center justify-between group">
                            <div className="flex items-center gap-2">
                              <span className="w-8 h-8 flex items-center justify-center bg-[var(--color-bg-secondary)] rounded text-[var(--color-text-secondary)]"><IconByName name={item.emoji || item.icon} className="w-4 h-4" /></span>
                              <span className="text-sm font-medium text-[var(--color-text-primary)]">{item.name}</span>
                            </div>
                            <span className="text-xs font-bold text-[var(--color-text-tertiary)] group-hover:text-[var(--color-text-secondary)] transition-colors">{item.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <SectionHeader>Manual Additions</SectionHeader>
      <div className="space-y-1.5">
        <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest">Dishes to highlight [Optional]</label>
        <textarea 
          className="w-full bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border-default)] rounded-xl px-4 py-3 text-sm focus:border-[var(--color-text-primary)] outline-none transition-all h-24"
          placeholder="Butter Chicken&#10;Garlic Naan"
          value={data.highlightDishes || ''}
          onChange={e => updateData({ highlightDishes: e.target.value })}
        />
        <p className="text-[9px] text-[var(--color-text-tertiary)] italic">One per line. AI includes them more often.</p>
      </div>
      </>)}

      {isServiceCategory && (
        <div className="space-y-6">
          {!hideSectionHeader && (
            <SectionHeader>Your courses/services</SectionHeader>
          )}
          <p className="text-xs text-[var(--color-text-secondary)] mb-2">Customers will pick these as quick options</p>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {getServicePresets(data.category).map(svc => {
              const currentServices = data.highlightDishes ? data.highlightDishes.split('\n').filter(Boolean) : [];
              const isSelected = currentServices.includes(svc);
              return (
                <button
                  key={svc}
                  type="button"
                  onClick={() => {
                    const newServices = isSelected 
                      ? currentServices.filter((s: string) => s !== svc)
                      : [...currentServices, svc];
                    updateData({ highlightDishes: newServices.join('\n') });
                  }}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all ${isSelected ? 'bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] border-[var(--color-text-primary)]' : 'bg-[var(--color-bg-primary)] text-[var(--color-text-secondary)] border-[var(--color-border-default)] hover:border-[var(--color-text-tertiary)]'}`}
                >
                  {isSelected ? "✓ " : "+ "}{svc}
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest">Add Custom Service</label>
            <div className="flex gap-2">
              <input 
                type="text"
                className="flex-1 bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border-default)] rounded-xl px-4 py-3 text-sm focus:border-[var(--color-text-primary)] outline-none transition-all placeholder:text-[var(--color-text-tertiary)]"
                placeholder={isJewelleryCategory ? "Add item (e.g. Bridal Set...)" : isEducationCategory ? "Add course (e.g. JEE Prep...)" : isGymCategory ? "Add your membership plans" : isSalonCategory ? "Add your services" : isDoctorClinicCategory || isDentalClinicCategory ? "Add medical service (e.g. Checkup)" : isGroceryCategory ? "Add product category (e.g. Dairy)" : isTaxCategory ? "e.g. Payroll Management" : "e.g. Custom Service"}
                value={newService}
                onChange={e => setNewService(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (newService.trim()) {
                      const currentServices = data.highlightDishes ? data.highlightDishes.split('\n').filter(Boolean) : [];
                      updateData({ highlightDishes: [...currentServices, newService.trim()].join('\n') });
                      setNewService("");
                    }
                  }
                }}
              />
              <button 
                type="button"
                className="px-6 py-3 bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] font-bold text-xs rounded-xl shadow-md hover:opacity-90 transition-all whitespace-nowrap"
                onClick={() => {
                  if (newService.trim()) {
                    const currentServices = data.highlightDishes ? data.highlightDishes.split('\n').filter(Boolean) : [];
                    updateData({ highlightDishes: [...currentServices, newService.trim()].join('\n') });
                    setNewService("");
                  }
                }}
              >
                Add
              </button>
            </div>
          </div>

          <div className="space-y-1.5 mt-6">
            <label className="text-[10px] font-black text-[var(--color-text-secondary)] uppercase tracking-widest">{isJewelleryCategory ? "Selected Collections/Services" : isEducationCategory ? "Selected Courses/Programs" : isGymCategory ? "Selected Memberships/Classes" : "Selected Services"}</label>
            <textarea 
              className="w-full bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border-default)] rounded-xl px-4 py-3 text-sm focus:border-[var(--color-text-primary)] outline-none transition-all h-24 placeholder:text-[var(--color-text-tertiary)]"
              placeholder={isJewelleryCategory ? "Your added collections and services will appear here..." : isEducationCategory ? "Your added courses and programs will appear here..." : isGymCategory ? "Your added memberships and classes will appear here..." : "Your added services will appear here..."}
              value={data.highlightDishes || ''}
              onChange={e => updateData({ highlightDishes: e.target.value })}
            />
            <p className="text-[9px] text-[var(--color-text-tertiary)] italic">One service per line. You can manually edit this list.</p>
          </div>
        </div>
      )}
    </div>
  )
}

const NFC_CARD_ID_REGEX = /^[A-Za-z0-9_-]{1,50}$/;
const NFC_CARD_ID_ERROR =
  'NFC card ID must be 1–50 characters using only letters, numbers, hyphens (-), or underscores (_).';

const Step5 = ({ data, updateData, showNfcField = false, nfcError = null, onClearNfcError, nfcInputRef }: any) => {
  return (
    <div className="space-y-8 pb-12">

      <InputField label="Welcome message" badge="optional" value={data.welcomeMsg} onChange={(e: any) => updateData({ welcomeMsg: e.target.value })} hint="Animated text on Premium plan only (Max 60 characters)" maxLength={60} />

      {showNfcField && (
        <InputField
          id="nfc-card-id-input"
          inputRef={nfcInputRef}
          label="NFC card ID"
          badge="optional"
          value={data.nfcCardId || ''}
          onChange={(e: any) => {
            if (onClearNfcError) onClearNfcError();
            updateData({ nfcCardId: e.target.value });
          }}
          placeholder="e.g. NFC-001"
          maxLength={50}
          errorHint={nfcError}
          hint="Optional — letters, numbers, hyphens (-), or underscores (_), max 50 characters"
        />
      )}
    </div>
  )
}

const Step6 = ({ data, onPreview }: { data: any, onPreview: () => void }) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const reviewUrl = data.scanUrl || (typeof window !== 'undefined' ? `${window.location.origin}/r/${data.slug || data.qr_slug || data.name?.toLowerCase().replace(/\s+/g, '-') || 'business'}` : `https://glowqr.com/r/${data.slug || data.qr_slug || data.name?.toLowerCase().replace(/\s+/g, '-') || 'business'}`);
  const qrRef = useRef<HTMLDivElement>(null);
  const qrCode = useRef<any>(null);

  useEffect(() => {
    import('qr-code-styling').then(({ default: QRCodeStyling }) => {
      if (!qrCode.current) {
        qrCode.current = new QRCodeStyling({
          width: 180,
          height: 180,
          data: reviewUrl,
          image: data.logo || undefined,
          dotsOptions: { color: "#000000", type: "rounded" },
          cornersSquareOptions: { type: "extra-rounded" },
          imageOptions: { crossOrigin: "anonymous", margin: 5 }
        });
        if (qrRef.current) {
          qrCode.current.append(qrRef.current);
        }
      } else {
        qrCode.current.update({ data: reviewUrl, image: data.logo || undefined });
      }
    });
  }, [reviewUrl, data.logo]);

  const handleDownloadPng = () => {
    if (qrCode.current) {
      qrCode.current.download({ name: `${data.name || 'GlowQR'}_QR`, extension: "png" });
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(reviewUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
  <div className="space-y-8 text-center w-full">

    <div className="flex flex-col items-center">
      <div className="relative bg-white border border-slate-200 rounded-[2.5rem] p-6 shadow-sm group cursor-pointer" onClick={onPreview}>
        <div className="relative text-[#6C63FF] overflow-hidden rounded-xl border border-slate-100 flex items-center justify-center min-h-[180px] min-w-[180px]">
           <div ref={qrRef} />
        </div>
        <div className="absolute inset-0 bg-[var(--color-brand-primary)]/0 group-hover:bg-[var(--color-brand-primary)]/5 transition-colors rounded-[2.5rem] flex items-center justify-center opacity-0 group-hover:opacity-100">
           <Search className="w-10 h-10 text-[var(--color-brand-primary)]" />
        </div>
      </div>
      <p className="mt-4 text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-widest">Scan to preview your customer experience</p>
    </div>

    <div className="flex justify-center gap-3">
      <button onClick={handleDownloadPng} className="px-5 py-3 border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all"><Download className="w-4 h-4" /> PNG</button>
      <button className="px-5 py-3 border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] transition-all opacity-50 cursor-not-allowed"><Layout className="w-4 h-4" /> SVG</button>
      <button className="px-5 py-3 border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-tertiary)] transition-all opacity-50 cursor-not-allowed"><Printer className="w-4 h-4" /> Print</button>
      <button onClick={handleCopyLink} className="px-5 py-3 border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] rounded-xl flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all relative">
        <LinkIcon className="w-4 h-4" /> {copiedLink ? 'Copied' : 'Link'}
      </button>
    </div>

    <SectionHeader>What happens next</SectionHeader>
    <div className="space-y-3">
      {[
        { icon: Layout, text: "Dashboard is now live. Every QR scan, rating, and Google redirect is tracked in real time." },
        { icon: QrCode, text: "We'll fetch your Google rating weekly via Places API. Before/after growth chart visible within 7 days." },
        { icon: Bell, text: "You'll get an email alert when a customer gives 1–2 stars so you can respond before it hits Google." },
        { icon: RefreshCw, text: "Update menu, theme, or welcome message anytime — QR code URL stays the same." }
      ].map((item, i) => (
        <div key={i} className="flex gap-4 p-4 bg-[var(--color-bg-secondary)] rounded-2xl border border-[var(--color-border-default)] text-left items-center">
          <item.icon className="w-5 h-5 text-[var(--color-text-tertiary)] shrink-0" />
          <p className="text-[11px] font-bold text-[var(--color-text-secondary)] leading-relaxed">{item.text}</p>
        </div>
      ))}
    </div>
  </div>
  );
}

const StepPlan = ({ data, updateData }: any) => {
  return (
    <div className="space-y-6 text-left">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-[#111111]/10 flex items-center justify-center text-[#111111]">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-900">Choose your Plan</h3>
          <p className="text-xs font-bold text-slate-400">Select the tier that fits your business needs.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => updateData({ plan: 'basic' })}
          className={`p-6 rounded-2xl border-2 text-left transition-all ${data.plan === 'basic' ? 'border-[#111111] bg-[#111111]/5' : 'border-slate-200 hover:border-[#111111]/50'}`}
        >
          <h4 className="text-lg font-black text-slate-900">Basic</h4>
          <p className="text-xs text-slate-500 mt-2 mb-4">Essential features for single locations.</p>
          <div className="text-2xl font-black text-slate-900 mb-4">$29<span className="text-sm text-slate-400 font-normal">/mo</span></div>
        </button>
        <button
          onClick={() => updateData({ plan: 'premium' })}
          className={`p-6 rounded-2xl border-2 text-left transition-all relative overflow-hidden ${data.plan === 'premium' ? 'border-[#F07C3C] bg-[#F07C3C]/5 shadow-sm' : 'border-slate-200 hover:border-[#F07C3C]/50'}`}
        >
          <div className="absolute top-3 right-3 bg-[#F07C3C] text-white text-[10px] font-black uppercase px-2 py-1 rounded-full">Recommended</div>
          <h4 className="text-lg font-black text-slate-900">Premium</h4>
          <p className="text-xs text-slate-500 mt-2 mb-4">Advanced analytics and premium flows.</p>
          <div className="text-2xl font-black text-slate-900 mb-4">$79<span className="text-sm text-slate-400 font-normal">/mo</span></div>
        </button>
      </div>
    </div>
  )
}


// --- Main Wizard Component ---

export default function OnboardingWizard() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [trialBlockedInfo, setTrialBlockedInfo] = useState<{ message: string; pricingUrl: string } | null>(null)
  const [nfcError, setNfcError] = useState<string | null>(null)
  const nfcInputRef = useRef<HTMLInputElement | null>(null)
  const [isNewUser, setIsNewUser] = useState(false)
  const businessSetupTracked = useRef(false)
  const lastSavedRef = useRef<{
    step1?: string;
    step2?: string;
    step3?: string;
    step4?: string;
    step5?: string;
    completed?: boolean;
  }>({})
  
  const [data, setData] = useState<any>({
    name: '', tagline: '', website: '', instagramUrl: '', googleReviewUrl: '', placeId: '',
    currentRating: 0.0, reviewCount: 0,
    city: '', area: '', address: '', phone: '', whatsapp: '', email: '',
    openTime: '09:00', closeTime: '22:00', daysOpen: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    category: 'restaurant', categoryLabel: '', businessType: '', categoryDetectedVersion: 0, spendRange: '₹500–₹1000', speciality: '', dietary: [],
    theme: 'free', primaryColor: '#6C63FF', variants: '3 variants', language: 'English',
    welcomeMsg: '', nfcCardId: '', leadRef: '',
    logo: null,
    plan: 'basic',
    menuItems: [
      { id: 1, name: "Signature Dish", icon: "Star" },
      { id: 2, name: "Popular Choice", icon: "Flame" },
      { id: 3, name: "Chef Special", icon: "ChefHat" },
      { id: 4, name: "House Favorite", icon: "Heart" },
    ]
  })

  useEffect(() => {
    const enabledCategories = [
      'restaurant', 'cafe', 'fastfood', 'bar', 'bakery', 'foodcourt',
      'jewellery', 'tax / ca firm', 'education', 'hotel', 'spa', 'salon', 'retail',
      'gym', 'medical', 'real_estate', 'doctor clinic', 'grocery/general retail',
      'dental clinic', 'other',
    ];

    const token = localStorage.getItem('token');
    if (!token) return;

    const { category: leadCategory, ref: leadRef } = consumeOnboardingParams();
    const matched = leadCategory
      ? enabledCategories.find(c => c.toLowerCase() === leadCategory.toLowerCase()) || null
      : null;
    const queryCategory: string | null = matched;
    if (matched || leadRef) {
      setData((prev: any) => ({
        ...prev,
        ...(matched
          ? {
              category: matched,
              businessType: matched === 'other' ? (prev.businessType || 'service') : (isNonFoodCategory(matched) ? 'service' : 'food'),
              categoryDetectedVersion: (prev.categoryDetectedVersion || 0) + 1,
            }
          : {}),
        ...(leadRef ? { leadRef } : {}),
      }));
    }

    setIsNewUser(localStorage.getItem('onboarding_completed') !== 'true');

    Promise.all([
      fetch(`${API_BASE_URL}/api/onboarding/status`, {
        headers: { 'Authorization': `Bearer ${token}` }
      }),
      fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      }).catch(() => null),
    ])
    .then(async ([res, meRes]) => {
      if (res.status === 401) {
        localStorage.removeItem('token');
        router.push('/login');
        throw new Error('Session expired');
      }
      const result = await res.json();
      let meEmail = "";
      if (meRes && meRes.ok) {
        const meData = await meRes.json().catch(() => null);
        meEmail = meData?.user?.email || "";
      }
      return { result, meEmail };
    })
    .then(({ result, meEmail }) => {
      if (result.business) {
        const parsed = result.business;
        if (result.is_onboarded || parsed.name) {
            setData((prev: any) => ({
              ...prev,
              name: parsed.name ?? prev.name,
              tagline: parsed.tagline ?? prev.tagline,
              googleReviewUrl: parsed.google_review_url ?? prev.googleReviewUrl,
              placeId: parsed.place_id ?? prev.placeId,
              currentRating: parsed.google_rating !== null ? parsed.google_rating : prev.currentRating,
              reviewCount: parsed.review_count !== null ? parsed.review_count : prev.reviewCount,
              city: parsed.city ?? prev.city,
              area: parsed.area_locality ?? prev.area,
              address: parsed.address ?? prev.address,
              phone: parsed.phone_number ?? prev.phone,
              whatsapp: parsed.whatsapp_number ?? prev.whatsapp,
              email: parsed.owner_email || prev.email || meEmail,
              openTime: parsed.business_hours?.opening ?? prev.openTime,
              closeTime: parsed.business_hours?.closing ?? prev.closeTime,
              daysOpen: parsed.business_hours?.days ?? prev.daysOpen,
              category: parsed.category ?? queryCategory ?? prev.category,
              categoryLabel: parsed.category_label ?? prev.categoryLabel,
              businessType: parsed.business_type ?? prev.businessType,
              categoryDetectedVersion: (parsed.category || queryCategory) ? (prev.categoryDetectedVersion || 0) + 1 : prev.categoryDetectedVersion,
              spendRange: parsed.price_range ?? prev.spendRange,
              speciality: parsed.cuisine_speciality ?? prev.speciality,
              dietary: parsed.dietary_options ?? prev.dietary,
              theme: parsed.animation_style === 'particle_burst' ? 'classic' : parsed.animation_style === 'minimal_fade' ? 'premium' : 'free',
              primaryColor: parsed.primary_color ?? prev.primaryColor,
              variants: parsed.ai_variant_count ? `${Math.min(Number(parsed.ai_variant_count) || 3, 3)} variants` : prev.variants,
              language: parsed.review_language ? parsed.review_language.charAt(0).toUpperCase() + parsed.review_language.slice(1) : prev.language,
              welcomeMsg: parsed.welcome_message ?? prev.welcomeMsg,
              nfcCardId: parsed.nfc_card_id ?? prev.nfcCardId,
              logo: parsed.logo_url ?? prev.logo,
              plan: parsed.plan ?? prev.plan,
              website: parsed.website_url ?? prev.website,
              instagramUrl: parsed.instagram_url ?? prev.instagramUrl,
              menuCategories: parsed.menu_data && Array.isArray(parsed.menu_data) ? parsed.menu_data : prev.menuCategories,
              signatureDish: parsed.signature_dish ?? prev.signatureDish,
              highlightDishes: parsed.highlighted_dishes ?? prev.highlightDishes
            }));
        } else if (meEmail) {
          setData((prev: any) => ({ ...prev, email: prev.email || meEmail }));
        }
      } else {
        localStorage.removeItem('glowqr_business_data');
        if (meEmail) {
          setData((prev: any) => ({ ...prev, email: prev.email || meEmail }));
        }
      }
    })
    .catch(err => console.error("Failed to load onboarding status", err));
  }, []);

  const updateData = (newData: any) => setData((prev: any) => ({ ...prev, ...newData }))

  const isServiceBusiness = data.businessType
    ? data.businessType === 'service'
    : isNonFoodCategory(data.category);

  const steps = IS_ONBOARDING_V2
    ? [
        { id: 'business', name: 'Your business' },
        { id: 'page', name: 'Your page' },
        { id: 'qr', name: 'QR ready' }
      ]
    : [
        { id: 'business', name: 'Business' },
        { id: 'location', name: 'Location' },
        { id: 'category', name: 'Category' },
        { id: 'menu', name: isServiceBusiness ? 'Services' : 'Menu' },
        { id: 'theme', name: 'Welcome' },
        { id: 'qr', name: 'QR Code' }
      ];

  const focusNfcInput = () => {
    setTimeout(() => {
      nfcInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      nfcInputRef.current?.focus();
    }, 0);
  };

  const validateNfcBeforeSubmit = (): boolean => {
    const trimmedNfc = (data.nfcCardId || '').trim();
    if (trimmedNfc && !NFC_CARD_ID_REGEX.test(trimmedNfc)) {
      setNfcError(NFC_CARD_ID_ERROR);
      focusNfcInput();
      return false;
    }
    return true;
  };

  const handleApiFailure = async (res: Response, stepLabel: string) => {
    if (res.status === 401) {
      localStorage.removeItem('token');
      router.push('/login');
      return true;
    }
    const errText = await res.text();
    console.error("Failed at step", stepLabel, errText);
    let parsedErr: any = errText;
    try { parsedErr = JSON.parse(errText).detail || errText; } catch(e) {}
    if (typeof parsedErr === 'object' && parsedErr?.message) parsedErr = parsedErr.message;
    const messageStr = typeof parsedErr === 'string' ? parsedErr : JSON.stringify(parsedErr);
    if (res.status === 422 && /nfc[_ ]?card[_ ]?id|nfc card/i.test(`${errText} ${messageStr}`)) {
      setNfcError(messageStr || NFC_CARD_ID_ERROR);
      focusNfcInput();
      return false;
    }
    setErrorMsg(messageStr);
    return false;
  };

  const getStep1Payload = () => {
    const trimmedName = (data.name || '').trim();
    const resolvedTagline =
      (data.tagline || '').trim() ||
      (trimmedName ? `Welcome to ${trimmedName}` : '');
    return {
      name: data.name,
      tagline: resolvedTagline,
      google_review_url: data.googleReviewUrl,
      website: data.website,
      instagram_url: data.instagramUrl,
      place_id: data.placeId,
      google_rating: parseFloat(data.currentRating) || 0.0,
      review_count: parseInt(data.reviewCount, 10) || 0
    };
  };

  const getStep2Signature = () => JSON.stringify({
    city: data.city || '',
    area: data.area || '',
    address: data.address || '',
    phone: data.phone || '',
    whatsapp: data.whatsapp || '',
    email: data.email || '',
    openTime: data.openTime || '09:00',
    closeTime: data.closeTime || '22:00',
    daysOpen: data.daysOpen || ["Mon","Tue","Wed","Thu","Fri","Sat"],
    primaryColor: data.primaryColor || '#6C63FF',
    logo: data.logo || null,
  });

  const getStep3Payload = () => {
    const step3Payload: Record<string, any> = {
      category: data.category,
      price_range: data.spendRange,
      cuisine_speciality: data.speciality,
    };
    if (data.category === 'other' && data.categoryLabel && data.categoryLabel.trim()) {
      step3Payload.category_label = data.categoryLabel.trim();
    }
    if (data.businessType) {
      step3Payload.business_type = data.businessType;
    }
    return step3Payload;
  };

  const getStep4Payload = () => {
    const isNonFood = data.businessType
      ? data.businessType === 'service'
      : isNonFoodCategory(data.category);
    let finalMenuCategories = data.menuCategories || [];
    const selectedServicesList = data.highlightDishes ? data.highlightDishes.split('\n').filter(Boolean) : [];
    if (isNonFood && selectedServicesList.length > 0) {
      finalMenuCategories = [{
        category: "Services",
        items: selectedServicesList.map((svc: string, index: number) => ({
          id: index,
          name: svc,
          emoji: "",
          price: null
        }))
      }];
    }
    return {
      signature_dish: data.signatureDish || '',
      highlighted_dishes: data.highlightDishes || '',
      menu_categories: finalMenuCategories
    };
  };

  const getStep5Signature = () => JSON.stringify({
    theme: data.theme || (data.plan === 'basic' ? 'classic' : 'premium'),
    language: data.language || 'English',
    primaryColor: data.primaryColor || '#6C63FF',
    variants: '3 variants',
    welcomeMsg: data.welcomeMsg || '',
    nfcCardId: IS_ONBOARDING_V2 ? (data.nfcCardId || '') : undefined,
    logo: data.logo || null,
  });

  const saveStep = async (apiStep: 1 | 2 | 3 | 4 | 5, headers: Record<string, string>) => {
    let res: Response;
    if (apiStep === 1) {
      res = await fetch(`${API_BASE_URL}/api/onboarding/step/1`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(getStep1Payload()),
      });
    } else if (apiStep === 2) {
      const formData = new FormData();
      formData.append('city', data.city || '');
      formData.append('area_locality', data.area || '');
      formData.append('address', data.address || '');
      formData.append('phone_number', data.phone || '');
      formData.append('whatsapp_number', data.whatsapp || '');
      formData.append('owner_email', data.email || '');
      formData.append('opening_time', data.openTime || '09:00');
      formData.append('closing_time', data.closeTime || '22:00');
      formData.append('days_open', JSON.stringify(data.daysOpen || ["Mon","Tue","Wed","Thu","Fri","Sat"]));
      formData.append('primary_color', data.primaryColor || '#6C63FF');
      if (data.logo && typeof data.logo === 'string' && data.logo.startsWith('data:image')) {
        try {
          const blobRes = await fetch(data.logo);
          const blob = await blobRes.blob();
          formData.append('logo', blob, 'logo.png');
        } catch (e) {
          console.error("Failed to parse logo data URL in step 2", e);
        }
      }
      res = await fetch(`${API_BASE_URL}/api/onboarding/step/2`, {
        method: 'POST',
        headers,
        body: formData,
      });
    } else if (apiStep === 3) {
      res = await fetch(`${API_BASE_URL}/api/onboarding/step/3`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(getStep3Payload()),
      });
    } else if (apiStep === 4) {
      const payload = getStep4Payload();
      console.log("Saving menu_data:", JSON.stringify(payload.menu_categories));
      console.log("Selected services:", JSON.stringify(data.highlightDishes ? data.highlightDishes.split('\n').filter(Boolean) : []));
      res = await fetch(`${API_BASE_URL}/api/onboarding/step/4`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } else {
      const formData = new FormData();
      formData.append('theme', data.theme || (data.plan === 'basic' ? 'classic' : 'premium'));
      formData.append('language', data.language || 'English');
      formData.append('primary_color', data.primaryColor || '#6C63FF');
      formData.append('variants', '3 variants');
      formData.append('welcome_msg', data.welcomeMsg || '');
      if (IS_ONBOARDING_V2) {
        formData.append('nfc_card_id', (data.nfcCardId || '').trim());
      }
      if (data.logo && typeof data.logo === 'string' && data.logo.startsWith('data:image')) {
        try {
          const blobRes = await fetch(data.logo);
          const blob = await blobRes.blob();
          formData.append('logo', blob, 'logo.png');
        } catch (e) {
          console.error("Failed to parse logo data URL in step 5", e);
        }
      }
      res = await fetch(`${API_BASE_URL}/api/onboarding/step/5`, {
        method: 'POST',
        headers,
        body: formData,
      });
    }

    if (!res.ok) {
      await handleApiFailure(res, String(apiStep));
      return false;
    }
    return true;
  };

  const saveComplete = async (headers: Record<string, string>) => {
    const completeRes = await fetch(`${API_BASE_URL}/api/onboarding/complete`, {
      method: 'POST',
      headers
    });
    if (!completeRes.ok) {
      const errText = await completeRes.text();
      let parsedErr: any = errText;
      try { parsedErr = JSON.parse(errText).detail || errText; } catch(e) {}
      if (typeof parsedErr === 'object' && parsedErr?.message) parsedErr = parsedErr.message;
      setErrorMsg(`Failed to complete: ${parsedErr}`);
      return false;
    }
    const completeData = await completeRes.json();
    if (Boolean(completeData?.trial_blocked)) {
      setTrialBlockedInfo({
        message: completeData?.trial_message || 'A trial was already used for this business. Choose a plan to continue.',
        pricingUrl: completeData?.pricing_url || '/pricing',
      });
    } else {
      setTrialBlockedInfo(null);
    }
    if (completeData.qr_code && completeData.qr_code.scan_url) {
      updateData({ scanUrl: completeData.qr_code.scan_url });
    }
    if (!businessSetupTracked.current) {
      businessSetupTracked.current = true;
      trackEvent('business_setup_completed', {
        ...getStoredUTMs(),
        ...(data.leadRef ? { ref: data.leadRef } : {}),
      });
    }
    return true;
  };

  const handleNext = async () => {
    setErrorMsg(null);
    setNfcError(null);
    const shouldValidateNfc = (IS_ONBOARDING_V2 && currentStep === 1) || (!IS_ONBOARDING_V2 && currentStep === 4);
    if (shouldValidateNfc && !validateNfcBeforeSubmit()) {
      return;
    }
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers: Record<string, string> = {
        'Authorization': `Bearer ${token}`
      };

      if (IS_ONBOARDING_V2) {
        if (currentStep === 0) {
          const sig1 = JSON.stringify(getStep1Payload());
          if (lastSavedRef.current.step1 !== sig1) {
            if (!(await saveStep(1, headers))) return;
            lastSavedRef.current.step1 = sig1;
          }
          const sig2 = getStep2Signature();
          if (lastSavedRef.current.step2 !== sig2) {
            if (!(await saveStep(2, headers))) return;
            lastSavedRef.current.step2 = sig2;
          }
          const sig3 = JSON.stringify(getStep3Payload());
          if (lastSavedRef.current.step3 !== sig3) {
            if (!(await saveStep(3, headers))) return;
            lastSavedRef.current.step3 = sig3;
          }
          setCurrentStep(1);
          return;
        }

        if (currentStep === 1) {
          const sig1 = JSON.stringify(getStep1Payload());
          if (lastSavedRef.current.step1 !== sig1) {
            if (!(await saveStep(1, headers))) return;
            lastSavedRef.current.step1 = sig1;
          }
          const sig2 = getStep2Signature();
          if (lastSavedRef.current.step2 !== sig2) {
            if (!(await saveStep(2, headers))) return;
            lastSavedRef.current.step2 = sig2;
          }
          const sig4 = JSON.stringify(getStep4Payload());
          if (lastSavedRef.current.step4 !== sig4) {
            if (!(await saveStep(4, headers))) return;
            lastSavedRef.current.step4 = sig4;
          }
          const sig5 = getStep5Signature();
          if (lastSavedRef.current.step5 !== sig5) {
            if (!(await saveStep(5, headers))) return;
            lastSavedRef.current.step5 = sig5;
          }
          if (!lastSavedRef.current.completed) {
            if (!(await saveComplete(headers))) return;
            lastSavedRef.current.completed = true;
          }
          setCurrentStep(2);
          return;
        }

        localStorage.setItem('onboarding_completed', 'true');
        localStorage.setItem('glowqr_business_data', JSON.stringify(data));
        router.push('/dashboard');
        return;
      }

      // V1 (6-step flow when NEXT_PUBLIC_ONBOARDING_V2 is off)
      if (currentStep >= 0 && currentStep <= 4) {
        const apiStep = (currentStep + 1) as 1 | 2 | 3 | 4 | 5;
        if (!(await saveStep(apiStep, headers))) return;
        if (currentStep === 4) {
          if (!(await saveComplete(headers))) return;
        }
        setCurrentStep(s => s + 1);
      } else {
        localStorage.setItem('onboarding_completed', 'true');
        localStorage.setItem('glowqr_business_data', JSON.stringify(data));
        router.push('/dashboard');
      }
    } catch (err: any) {
      console.error("API error", err);
      if (err.message === "Failed to fetch") {
        setErrorMsg("Network error: Could not connect to the backend server. Please ensure the server is running or check your internet connection.");
      } else {
        setErrorMsg(err.message || "Network error occurred");
      }
    } finally {
      setLoading(false);
    }
  }

  const handleBack = () => {
    setErrorMsg(null)
    setNfcError(null)
    if (currentStep > 0) setCurrentStep(s => s - 1)
  }

  const totalSteps = steps.length
  const isQrStep = currentStep === totalSteps - 1
  const progress = ((currentStep + 1) / totalSteps) * 100

  return (
    <div className="min-h-screen bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] font-sans antialiased onboarding-root flex flex-col" suppressHydrationWarning>
      <style>{STYLES}</style>

      {/* Modern Header with Logo */}
      <header className="sticky top-0 z-50 bg-[var(--color-bg-primary)]/80 backdrop-blur-md border-b border-[var(--color-border-default)]">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[var(--color-text-primary)]">
            <GlowLogo size={32} />
            <span className="font-display text-sm font-black tracking-tight">GlowQR</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              {steps.map((s, idx) => (
                <div 
                  key={s.id} 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${currentStep === idx ? 'bg-[var(--color-text-primary)] text-[var(--color-bg-primary)] shadow-md' : currentStep > idx ? 'bg-[var(--color-text-secondary)] text-[var(--color-bg-primary)]' : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border border-[var(--color-border-default)]'}`}
                >
                  {idx + 1}
                </div>
              ))}
            </div>
            {isNewUser && (
              <button onClick={() => window.open('/onboarding/tutorial', '_blank')} className="ml-4 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-primary)] bg-[var(--color-bg-secondary)] border border-[var(--color-border-default)] hover:bg-[var(--color-text-primary)] hover:text-[var(--color-bg-primary)] px-3 py-1.5 rounded-full transition-colors flex items-center gap-1">
                <PlayCircle className="w-3 h-3" /> Watch Tutorial
              </button>
            )}
            <button onClick={() => router.push('/dashboard')} className="ml-4 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors">
              Save & Exit
            </button>
          </div>
        </div>
      </header>

      {/* Main Wizard Layout */}
      <main className="flex-1 flex items-center justify-center p-4 lg:p-12 w-full max-w-7xl mx-auto">
        
        {/* Centered Wizard Card */}
        <div className="w-full max-w-[700px] glass-card rounded-[2.5rem] flex flex-col overflow-hidden relative shadow-2xl mx-auto">
          {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-[var(--color-bg-secondary)] z-30">
          <motion.div 
            className="h-full bg-[var(--color-text-primary)] shadow-[0_0_10px_rgba(26,138,60,0.3)]"
            animate={{ width: `${progress}%` }}
            transition={{ type: "spring", stiffness: 50 }}
          />
        </div>

        {/* Card Header */}
        <div className="relative z-20 bg-[var(--color-bg-primary)] p-10 pb-6 border-b border-[var(--color-border-default)]">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-default)] text-[10px] font-black uppercase tracking-widest rounded-full">Step {currentStep + 1}</span>
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-[0.3em]">/ {steps[currentStep]?.name || steps[steps.length - 1].name}</span>
          </div>
          {IS_ONBOARDING_V2 ? (
            <>
              <h2 className="text-3xl font-black text-[var(--color-text-primary)] leading-tight">
                {currentStep === 0 && "Your business"}
                {currentStep === 1 && "Your page"}
                {currentStep === 2 && "Your QR is ready to glow!"}
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-2">
                {currentStep === 0 && "Add your business details, Google link, category, and location"}
                {currentStep === 1 && (isServiceBusiness
                  ? "Customize your branding, links, your courses/services, and optional NFC card"
                  : "Customize your branding, links, menu, and optional NFC card")}
                {currentStep === 2 && "Download your QR code and start collecting stars"}
              </p>
            </>
          ) : (
            <>
              <h2 className="text-3xl font-black text-[var(--color-text-primary)] leading-tight">
                {currentStep === 0 && "Tell us about your brand"}
                {currentStep === 1 && "Where are you located?"}
                {currentStep === 2 && "What's your specialty?"}
                {currentStep === 3 && (isServiceBusiness ? "Your courses/services" : "Setup your digital menu")}
                {currentStep === 4 && "Welcome message"}
                {currentStep === 5 && "Your QR is ready to glow!"}
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)] mt-2">
                {currentStep === 0 && "Information used to personalize your review experience"}
                {currentStep === 1 && "Included in reviews to help your local SEO ranking"}
                {currentStep === 2 && "Helps AI tailor the right words and context for your business"}
                {currentStep === 3 && (isServiceBusiness ? "Customers will pick these as quick options" : "Dishes will be suggested to customers as chips")}
                {currentStep === 4 && "Add a short greeting shown to customers on your review page"}
                {currentStep === 5 && "Download your QR code and start collecting stars"}
              </p>
            </>
          )}
        </div>

        {/* Card Body */}
        <div className="relative z-10 p-10 max-h-[65vh] overflow-y-auto custom-scrollbar">
          {trialBlockedInfo && (
            <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-amber-900">
              <span className="text-sm font-semibold">{trialBlockedInfo.message}</span>
              <a
                href={trialBlockedInfo.pricingUrl}
                className="shrink-0 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
              >
                Choose a plan →
              </a>
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              {IS_ONBOARDING_V2 ? (
                <>
                  {currentStep === 0 && (
                    <div className="space-y-8">
                      <Step1 data={data} updateData={updateData} mode="business" />
                      <SectionHeader>Business Category</SectionHeader>
                      <Step3 data={data} updateData={updateData} />
                      <SectionHeader>Location & Contact</SectionHeader>
                      <Step2 data={data} updateData={updateData} section="location" />
                    </div>
                  )}
                  {currentStep === 1 && (
                    <div className="space-y-8">
                      <Step2 data={data} updateData={updateData} section="branding" />
                      <SectionHeader>Links & Welcome</SectionHeader>
                      <div className="space-y-6">
                        <InstagramField data={data} updateData={updateData} />
                        <Step5
                          data={data}
                          updateData={updateData}
                          showNfcField={true}
                          nfcError={nfcError}
                          onClearNfcError={() => setNfcError(null)}
                          nfcInputRef={nfcInputRef}
                        />
                      </div>
                      <SectionHeader>{isServiceBusiness ? "Your courses/services" : "Menu"}</SectionHeader>
                      <Step4 data={data} updateData={updateData} onSkip={handleNext} hideSectionHeader={true} />
                    </div>
                  )}
                  {currentStep === 2 && <Step6 data={data} onPreview={() => setShowPreview(true)} />}
                </>
              ) : (
                <>
                  {currentStep === 0 && <Step1 data={data} updateData={updateData} />}
                  {currentStep === 1 && <Step2 data={data} updateData={updateData} />}
                  {currentStep === 2 && <Step3 data={data} updateData={updateData} />}
                  {currentStep === 3 && <Step4 data={data} updateData={updateData} onSkip={handleNext} />}
                  {currentStep === 4 && (
                    <Step5
                      data={data}
                      updateData={updateData}
                      nfcError={nfcError}
                      onClearNfcError={() => setNfcError(null)}
                      nfcInputRef={nfcInputRef}
                    />
                  )}
                  {currentStep === 5 && <Step6 data={data} onPreview={() => setShowPreview(true)} />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Card Footer */}
        <div className="flex flex-col bg-[var(--color-bg-primary)]/90 backdrop-blur-md sticky bottom-0 border-t border-[var(--color-border-default)] rounded-b-[2.5rem]">
          {errorMsg && (
            <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-100 rounded-lg flex items-center gap-2 text-red-600 animate-in fade-in">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <p className="text-xs font-bold">{errorMsg}</p>
            </div>
          )}
          <div className="p-6 flex items-center justify-between">
            <div className="flex-1">
            {currentStep > 0 && (
              <button 
                onClick={handleBack}
                className="px-5 py-2.5 bg-[var(--color-bg-secondary)] text-[var(--color-text-secondary)] border border-[var(--color-border-default)] rounded-lg text-xs font-bold uppercase tracking-wider hover:opacity-80 transition-all"
              >
                Back
              </button>
            )}
          </div>
          
          <div className="flex-1 flex justify-center">
            <span className="text-[10px] font-bold text-[var(--color-text-tertiary)] uppercase tracking-widest">Step {currentStep + 1} of {totalSteps}</span>
          </div>
          
          <div className="flex-1 flex justify-end">
            <button 
              onClick={handleNext}
              disabled={loading}
              className={`group px-5 py-2.5 border-2 border-[var(--color-text-primary)] text-[var(--color-text-primary)] rounded-lg font-bold text-xs uppercase tracking-wider transition-all hover:bg-[var(--color-text-primary)] hover:text-[var(--color-bg-primary)] flex items-center gap-2 whitespace-nowrap ${loading ? 'opacity-50 pointer-events-none' : ''}`}
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {isQrStep ? 'Go to Dashboard' : 'Next Step'}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
        </div>
        </div>
      </main>

      {/* Simulation Preview Modal (Always Modal now) */}
      <AnimatePresence>
        {showPreview && isQrStep && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4">
             <motion.div 
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
               onClick={() => setShowPreview(false)}
             />
             <motion.div 
               initial={{ opacity: 0, scale: 0.9, y: 20 }} 
               animate={{ opacity: 1, scale: 1, y: 0 }} 
               exit={{ opacity: 0, scale: 0.9, y: 20 }}
               className="relative z-10 w-full h-full sm:max-w-[360px] sm:h-[720px] bg-white sm:rounded-[3rem] overflow-hidden shadow-2xl border-[10px] border-[#0C0C0C]"
             >
                <button onClick={() => setShowPreview(false)} className="absolute top-8 right-8 z-[110] w-10 h-10 bg-slate-900/50 text-white rounded-full flex items-center justify-center hover:bg-slate-900/80 transition-all">
                  <X className="w-5 h-5" />
                </button>
                
                {/* Notch */}
                <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-[#0C0C0C] rounded-b-2xl z-50" />
                
                <Suspense fallback={
                  <div className="h-full flex items-center justify-center bg-slate-50">
                    <RefreshCw className="w-8 h-8 text-[var(--color-brand-primary)] animate-spin" />
                  </div>
                }>
                  <ReviewPageOrchestrator isEmbedded={true} initialData={{ ...data, welcomeMessage: data.welcomeMsg, qr_slug: data.slug || data.qr_slug || '', logo: data.logo || null, plan: data.plan || 'premium' }} />
                </Suspense>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
