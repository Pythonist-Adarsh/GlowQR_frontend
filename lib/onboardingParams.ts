const STORAGE_KEY = 'glowqr_onboarding_params';
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

export interface OnboardingLeadParams {
  category: string | null;
  ref: string | null;
}

interface StoredOnboardingParams {
  category: string | null;
  ref: string | null;
  savedAt: number;
}

function readValidStoredParams(): StoredOnboardingParams | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.savedAt !== 'number' ||
      !Number.isFinite(parsed.savedAt)
    ) {
      return null;
    }
    if (Date.now() - parsed.savedAt > MAX_AGE_MS) {
      return null;
    }
    const category = typeof parsed.category === 'string' && parsed.category.trim()
      ? parsed.category.trim()
      : null;
    const ref = typeof parsed.ref === 'string' && parsed.ref.trim()
      ? parsed.ref.trim()
      : null;
    return { category, ref, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

/**
 * Capture optional ?category= and ?ref= query params into localStorage
 * so lead intent survives sign-up/login, tutorial, and new-tab onboarding.
 */
export function captureOnboardingParamsFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category')?.trim() || null;
    const ref = params.get('ref')?.trim() || null;
    if (!category && !ref) return;

    const existing = readValidStoredParams();
    const payload: StoredOnboardingParams = {
      category: category || existing?.category || null,
      ref: ref || existing?.ref || null,
      savedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage access failures cleanly
  }
}

/**
 * Read optional ?category= and ?ref= from URL or localStorage once
 * (ignoring entries older than 24 hours), then clear stored localStorage.
 */
export function consumeOnboardingParams(): OnboardingLeadParams {
  if (typeof window === 'undefined') {
    return { category: null, ref: null };
  }
  let category: string | null = null;
  let ref: string | null = null;
  try {
    const params = new URLSearchParams(window.location.search);
    const urlCategory = params.get('category')?.trim() || null;
    const urlRef = params.get('ref')?.trim() || null;

    const stored = readValidStoredParams();
    localStorage.removeItem(STORAGE_KEY);

    category = urlCategory || stored?.category || null;
    ref = urlRef || stored?.ref || null;
  } catch {
    // Ignore storage access failures cleanly
  }
  return { category, ref };
}
