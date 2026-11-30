export const NON_FOOD_CATEGORIES = [
  'tax / ca firm',
  'education',
  'jewellery',
  'salon',
  'spa',
  'gym',
  'medical',
  'retail',
  'hotel',
  'real_estate',
  'doctor clinic',
  'grocery/general retail',
  'dental clinic',
  'other',
] as const;

export const GENERIC_SERVICE_PRESETS: string[] = [
  'General Services',
  'Consultation',
  'Customer Support',
];

export const SERVICE_PRESETS: Record<string, string[]> = {
  'jewellery': [
    'Bridal Set',
    'Necklace Collection',
    'Ring Collection',
    'Earrings',
    'Maang Tikka',
    'Bangles & Kada',
    'Custom Jewellery',
    'Saree & Lehenga',
  ],
  'tax / ca firm': [
    'ITR Filing',
    'GST Registration',
    'Company Registration',
    'Tax Audit',
    'Accounting & Bookkeeping',
  ],
  'education': [
    'JEE Preparation',
    'NEET Coaching',
    'Class 10 Board Prep',
    'Class 12 Board Prep',
    'Spoken English',
    'Computer Courses',
    'MBA Entrance',
    'Foundation Batch',
  ],
  'salon': [
    'Haircut & Styling',
    'Hair Color & Treatment',
    'Facial & Cleanup',
    'Waxing & Threading',
    'Bridal Makeup',
    'Manicure & Pedicure',
  ],
  'gym': [
    'Personal Training',
    'Group Classes (Zumba/Yoga/Aerobics)',
    'Gym Membership',
    'Diet & Nutrition Consultation',
    'CrossFit / Functional Training',
    'Physiotherapy & Recovery',
  ],
  'real_estate': [
    'Residential Sales',
    'Commercial Leasing',
    'Property Management',
    'Rental Properties',
    'Plots & Land',
    'Legal & Documentation',
  ],
  'doctor clinic': [
    'General Consultation',
    'Specialist Consultation',
    'Health Checkup',
    'Diagnostics',
    'Teleconsultation',
    'Prescription Refill',
  ],
  'dental clinic': [
    'Teeth Cleaning',
    'Root Canal',
    'Teeth Whitening',
    'Tooth Extraction',
    'Dental Implants',
    'Braces & Aligners',
    'Dental Checkup',
  ],
  'grocery/general retail': [
    'Daily Groceries',
    'Fresh Fruits & Veggies',
    'Dairy & Bakery',
    'Home Care',
    'Personal Care',
    'Snacks & Beverages',
    'Baby Care',
  ],
  'other': GENERIC_SERVICE_PRESETS,
  'hotel': GENERIC_SERVICE_PRESETS,
  'spa': GENERIC_SERVICE_PRESETS,
  'retail': GENERIC_SERVICE_PRESETS,
  'medical': GENERIC_SERVICE_PRESETS,
};

const SERVICE_ID_PREFIXES: Record<string, string> = {
  'tax / ca firm': 'tax_def',
  'jewellery': 'jewel_def',
  'education': 'edu_def',
  'salon': 'salon_def',
  'gym': 'gym_def',
  'real_estate': 'real_def',
  'doctor clinic': 'doc_def',
  'dental clinic': 'den_def',
  'grocery/general retail': 'gro_def',
};

/**
 * Normalize any stored or display category string into a canonical key.
 */
export function normalizeCategory(raw?: string): string {
  const lower = (raw || '').toLowerCase().trim();
  if (!lower) return '';
  if (lower.includes('jewellery')) return 'jewellery';
  if (lower.includes('real estate') || lower === 'real_estate') return 'real_estate';
  if (lower === 'domestic mart' || lower === 'grocery/general retail') {
    return 'grocery/general retail';
  }
  return lower;
}

/**
 * Return true when the category represents a non-food/service business.
 */
export function isNonFoodCategory(raw?: string): boolean {
  const canonical = normalizeCategory(raw);
  return (NON_FOOD_CATEGORIES as readonly string[]).includes(canonical);
}

/**
 * Return the preset services list for any non-food category.
 */
export function getServicePresets(raw?: string): string[] {
  const canonical = normalizeCategory(raw);
  return SERVICE_PRESETS[canonical] ?? GENERIC_SERVICE_PRESETS;
}

/**
 * Build default selectable service chips with stable IDs for ReviewFlow.
 */
export function getDefaultServiceChips(raw?: string): { id: string; name: string }[] {
  const canonical = normalizeCategory(raw);
  const prefix = SERVICE_ID_PREFIXES[canonical] ?? 'srv_def';
  return getServicePresets(raw).map((name, idx) => ({
    id: `${prefix}_${idx + 1}`,
    name,
  }));
}

export const DEFAULT_SERVICE_ID_MAP: Record<string, string> = Object.entries(SERVICE_PRESETS).reduce(
  (acc, [key, items]) => {
    const prefix = SERVICE_ID_PREFIXES[key] ?? 'srv_def';
    items.forEach((name, idx) => {
      const id = `${prefix}_${idx + 1}`;
      if (!acc[id]) {
        acc[id] = name;
      }
    });
    return acc;
  },
  {} as Record<string, string>
);
