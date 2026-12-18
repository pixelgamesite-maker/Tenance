// Public marketplace listings — demo data (fictional). This is what the
// marketplace renders for the MVP. Later, listings derive from vacant units a
// landlord publishes; the shapes here match that future source.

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
  agencyFee: number; // we show this is ₦0 on transparent listings
  cautionDeposit: number; // refundable, shown separately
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

export const listings: Listing[] = [
  {
    id: "lst-ph-1",
    title: "Modern 2-bedroom flat near Rumuola",
    type: "2_bed",
    area: "Rumuola",
    city: "Port Harcourt",
    state: "Rivers",
    bedrooms: 2,
    bathrooms: 2,
    rent: 800000,
    agreementFee: 40000,
    legalFee: 20000,
    agencyFee: 0,
    cautionDeposit: 100000,
    available: true,
    managedBy: "Chidi Okeke",
    verification: ["identity", "authorized_manager", "inspected", "listing_verified"],
    amenities: ["Prepaid meter", "Borehole water", "Parking", "Security", "Balcony"],
    description:
      "Clean, well-finished 2-bedroom flat in a quiet compound close to Rumuola junction. Tiled floors, en-suite master, and steady water supply.",
  },
  {
    id: "lst-ph-2",
    title: "Self-contained apartment in Woji",
    type: "self_contained",
    area: "Woji",
    city: "Port Harcourt",
    state: "Rivers",
    bedrooms: 1,
    bathrooms: 1,
    rent: 450000,
    agreementFee: 25000,
    legalFee: 15000,
    agencyFee: 0,
    cautionDeposit: 50000,
    available: true,
    managedBy: "Palm Court Management",
    verification: ["identity", "listing_verified"],
    amenities: ["Prepaid meter", "Water", "Tiled"],
    description:
      "Compact self-contained unit, ideal for a young professional. Secure estate with a resident caretaker.",
  },
  {
    id: "lst-ph-3",
    title: "Spacious 3-bedroom in GRA Phase 2",
    type: "3_bed",
    area: "GRA Phase 2",
    city: "Port Harcourt",
    state: "Rivers",
    bedrooms: 3,
    bathrooms: 3,
    rent: 1800000,
    agreementFee: 90000,
    legalFee: 50000,
    agencyFee: 0,
    cautionDeposit: 200000,
    available: true,
    managedBy: "Chidi Okeke",
    verification: ["identity", "authorized_manager", "ownership", "inspected", "listing_verified"],
    amenities: ["24h estate power", "Borehole", "Parking", "Security", "POP ceiling", "Fitted kitchen"],
    description:
      "Premium 3-bedroom flat in a serviced estate with reliable power and tight security. All rooms en-suite.",
  },
  {
    id: "lst-ph-4",
    title: "Studio near Garrison",
    type: "studio",
    area: "Garrison",
    city: "Port Harcourt",
    state: "Rivers",
    bedrooms: 1,
    bathrooms: 1,
    rent: 380000,
    agreementFee: 20000,
    legalFee: 10000,
    agencyFee: 0,
    cautionDeposit: 40000,
    available: false,
    managedBy: "Palm Court Management",
    verification: ["identity", "listing_verified"],
    amenities: ["Prepaid meter", "Water"],
    description:
      "Neat studio in a central location, walking distance to shops and transport.",
  },
  {
    id: "lst-lag-1",
    title: "2-bedroom apartment in Yaba",
    type: "2_bed",
    area: "Yaba",
    city: "Lagos",
    state: "Lagos",
    bedrooms: 2,
    bathrooms: 2,
    rent: 2500000,
    agreementFee: 125000,
    legalFee: 125000,
    agencyFee: 0,
    cautionDeposit: 250000,
    available: true,
    managedBy: "Lagos Homes Ltd",
    verification: ["identity", "authorized_manager", "inspected", "listing_verified"],
    amenities: ["Prepaid meter", "Water", "Parking", "Security", "Elevator"],
    description:
      "Bright 2-bedroom in a serviced block near tech hubs. Walk-up to a quiet top floor with good natural light.",
  },
  {
    id: "lst-lag-2",
    title: "1-bedroom flat in Surulere",
    type: "1_bed",
    area: "Surulere",
    city: "Lagos",
    state: "Lagos",
    bedrooms: 1,
    bathrooms: 1,
    rent: 1400000,
    agreementFee: 70000,
    legalFee: 70000,
    agencyFee: 0,
    cautionDeposit: 150000,
    available: true,
    managedBy: "Lagos Homes Ltd",
    verification: ["identity", "listing_verified"],
    amenities: ["Prepaid meter", "Water", "Security"],
    description:
      "Comfortable 1-bedroom in a well-kept compound, close to the National Stadium and major roads.",
  },
  {
    id: "lst-lag-3",
    title: "Duplex in Lekki Phase 1",
    type: "duplex",
    area: "Lekki Phase 1",
    city: "Lagos",
    state: "Lagos",
    bedrooms: 4,
    bathrooms: 5,
    rent: 7500000,
    agreementFee: 375000,
    legalFee: 375000,
    agencyFee: 0,
    cautionDeposit: 750000,
    available: true,
    managedBy: "Lagos Homes Ltd",
    verification: ["identity", "authorized_manager", "ownership", "inspected", "listing_verified"],
    amenities: ["24h power", "Borehole", "2-car parking", "Security", "Fitted kitchen", "BQ"],
    description:
      "Spacious 4-bedroom semi-detached duplex with a BQ, in a gated Lekki Phase 1 estate with round-the-clock security.",
  },
  {
    id: "lst-lag-4",
    title: "Self-contained in Gbagada",
    type: "self_contained",
    area: "Gbagada",
    city: "Lagos",
    state: "Lagos",
    bedrooms: 1,
    bathrooms: 1,
    rent: 900000,
    agreementFee: 45000,
    legalFee: 45000,
    agencyFee: 0,
    cautionDeposit: 100000,
    available: true,
    managedBy: "Lagos Homes Ltd",
    verification: ["identity", "inspected", "listing_verified"],
    amenities: ["Prepaid meter", "Water", "Tiled", "Security"],
    description:
      "Tidy self-contained unit on a quiet street, freshly painted, with a dedicated prepaid meter.",
  },
];

export interface ListingFilters {
  city?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  verifiedOnly?: boolean;
  q?: string;
}

export function filterListings(f: ListingFilters): Listing[] {
  return listings.filter((l) => {
    if (f.city && l.city !== f.city) return false;
    if (f.type && l.type !== f.type) return false;
    if (f.minPrice && l.rent < f.minPrice) return false;
    if (f.maxPrice && l.rent > f.maxPrice) return false;
    if (f.beds && l.bedrooms < f.beds) return false;
    if (f.verifiedOnly && !l.verification.includes("inspected")) return false;
    if (f.q) {
      const hay = `${l.title} ${l.area} ${l.city}`.toLowerCase();
      if (!hay.includes(f.q.toLowerCase())) return false;
    }
    return true;
  });
}

export function getListing(id: string): Listing | undefined {
  return listings.find((l) => l.id === id);
}

export function similarListings(listing: Listing, limit = 3): Listing[] {
  return listings
    .filter((l) => l.id !== listing.id && l.city === listing.city)
    .slice(0, limit);
}
