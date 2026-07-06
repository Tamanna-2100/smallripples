// ─── Domain Types ────────────────────────────────────────────────────────────

export type Country = "USA" | "Canada" | "UK" | "India" | "Global" | "Local";

export type DonationMethod =
  | "Credit Card"
  | "Debit Card"
  | "Venmo"
  | "PayPal"
  | "Apple Pay"
  | "Zelle";

export type Category =
  | "Food Scarcity"
  | "Zero Waste"
  | "Corporate Pollution"
  | "Inclusivity";

export interface NGO {
  id: string;
  name: string;
  tagline: string;
  country: Country;
  donationMethods: DonationMethod[];
  categories: Category[];
  url: string;
  /** Tailwind background color class for the card accent strip */
  accentColor: string;
  /** Emoji icon representing the NGO */
  icon: string;
}

// ─── Filter State ─────────────────────────────────────────────────────────────

export interface FilterState {
  countries: Country[];
  donationMethods: DonationMethod[];
  categories: Category[];
}

// ─── Upload State ─────────────────────────────────────────────────────────────

export type UploadStatus = "idle" | "submitted";
