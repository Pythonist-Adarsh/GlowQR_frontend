export function hexToRgb(hex: string) {
  let c = (hex || '').replace('#', '').trim();
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  if (!/^[0-9a-fA-F]{6}$/.test(c)) {
    return { r: 47, g: 95, b: 224 };
  }
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return { r, g, b };
}

function channelToLinear(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

export function getContrastRatio(lumA: number, lumB: number): number {
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getBrandContrast(brandColor: string) {
  const lum = getRelativeLuminance(brandColor);
  const contrastWhite = getContrastRatio(lum, 1);
  const contrastBlack = getContrastRatio(lum, 0);
  // Require at least 3:1 (WCAG large/UI text) contrast for white text so rich reds keep white text,
  // while bright orange (#F59E0B), sky, and pastels switch to dark text.
  const isDarkText = contrastWhite < 3.0;
  return {
    textColor: isDarkText ? '#111111' : '#FFFFFF',
    isDarkText,
    contrastWhite,
    contrastBlack,
    isTooLight: contrastWhite < 1.8,
  };
}

export function getThemeVariables(plan: string, brandColor: string) {
  // Use #2F5FE0 as fallback, but if the old default #6366F1 was passed, 
  // we could just treat it as the accent, or override it.
  // The user requested: "The accent hook should just default silently to #2F5FE0 for every business unless a value is already set in whatever field you find."
  const isOldDefault = brandColor === '#6366F1' || brandColor === '#1D9E75' || !brandColor;
  const accentColor = isOldDefault ? '#2F5FE0' : brandColor;

  const { r, g, b } = hexToRgb(accentColor);
  const { textColor } = getBrandContrast(accentColor);

  return {
    '--accent': accentColor,
    '--accent-rgb': `${r}, ${g}, ${b}`,
    '--accent-text': textColor,
    '--bg-primary': '#FAFAF8',
    '--bg-card': '#FFFFFF',
    '--text-primary': '#1F2430',
    '--text-secondary': '#62687A',
    '--text-muted': '#9BA0AE',
    '--border-default': '#E2E4E9',
    
    // Success (Green)
    '--success-main': '#159652',
    '--success-bg': '#E3F6EA',
    '--success-text': '#0B5C31',
    
    // Rating Stars (Amber)
    '--star-filled': '#F0A93E',
    '--star-empty': '#E2E4E9',
    
    // Error (Red)
    '--error-main': '#D8434B',
    '--error-bg': '#FCE6E7',
    '--error-text': '#8C242B'
  } as React.CSSProperties & Record<string, string>;
}
