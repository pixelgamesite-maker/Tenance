// Marketplace listing types and helpers. Data now comes from Supabase
// (see listings-data.ts); there is no bundled sample data.

export type VerificationLevel =
  | "identity"
  | "authorized_manager"
  | "ownership"
  | "inspected"
  | "listing_verified";

export const VERIFICATION_LABEL: Record<VerificationLevel, string> = {
  identity: "Identity verified",
  authorized_manager: "Authorized manager",
  ownership: "Ownership reviewed",
  inspected: "Property inspected",
  listing_verified: "Listing verified",
};

export type PropertyType =
  | "self_contained"
  | "studio"
  | "1_bed"
  | "2_bed"
  | "3_bed"
  | "duplex";

export const TYPE_LABEL: Record<PropertyType, string> = {
  self_contained: "Self-contained",
  studio: "Studio",
  "1_bed": "1-bedroom",
  "2_bed": "2-bedroom",
  "3_bed": "3-bedroom",
  duplex: "Duplex",
};

export interface Listing {
  id: string;
  title: string;
  type: PropertyType;
  area: string;
  city: string;
  state: string;
  bedrooms: number;
  bathrooms: number;
  rent: number; // annual
  agreementFee: number;
  legalFee: number;
  agencyFee: number;
  cautionDeposit: number;
  available: boolean;
  managedBy: string;
  verification: VerificationLevel[];
  amenities: string[];
  description: string;
}

export function moveInTotal(l: Listing): number {
  // Mandatory, non-refundable move-in cost (caution is refundable, shown apart).
  return l.rent + l.agreementFee + l.legalFee + l.agencyFee;
}

export const CITIES = ["Port Harcourt", "Lagos"] as const;

export interface ListingFilters {
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  verifiedOnly?: boolean;
  q?: string;
}
