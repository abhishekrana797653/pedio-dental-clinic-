export type ThemeMode = 'light' | 'dark';

export type CurrencyCode = 'INR' | 'USD';

export type TreatmentCategory =
  | 'all'
  | 'cosmetic'
  | 'orthodontics'
  | 'implants'
  | 'clinic';

export type SortOrder = 'featured' | 'newest' | 'impact';

export interface DoctorProfile {
  indexLabel: string;
  name: string;
  role: string;
  meta: string;
  image: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<TreatmentCategory, 'all'>;
  categoryLabel: string;
  year: number;
  impactScore: number;
  metric: string;
  client: string;
  summary: string;
  image: string;
  alt: string;
  tags: string[];
}

export interface SearchEntry {
  title: string;
  kind: 'Page' | 'Treatment' | 'Review' | 'FAQ';
  description: string;
  url: string;
  keywords: string;
}

export interface StudioStatus {
  isOpen: boolean;
  label: string;
}
