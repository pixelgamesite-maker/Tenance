// Marketplace data from Supabase. With no backend configured, these return
// empty results (no sample data) so the site shows honest empty states.

import { hasSupabase } from "./supabase/config";
import type {
  Listing,
  PropertyType,
  VerificationLevel,
  ListingFilters,
} from "./listings";

type Row = Record<string, unknown>;
const num = (v: unknown) => Number(v ?? 0);
const str = (v: unknown) => (v == null ? "" : String(v));
const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);

function mapListing(r: Row): Listing {
  return {
    id: str(r.id),
    title: str(r.title),
    type: str(r.type) as PropertyType,
    area: str(r.area),
    city: str(r.city),
    state: str(r.state),
    bedrooms: num(r.bedrooms),
    bathrooms: num(r.bathrooms),
    rent: num(r.rent),
    agreementFee: num(r.agreement_fee),
    legalFee: num(r.legal_fee),
    agencyFee: num(r.agency_fee),
    cautionDeposit: num(r.caution_deposit),
    available: Boolean(r.available),
    managedBy: str(r.managed_by),
    verification: arr(r.verification) as VerificationLevel[],
    amenities: arr(r.amenities),
    description: str(r.description),
  };
}

export async function loadListings(f: ListingFilters = {}): Promise<Listing[]> {
  if (!hasSupabase()) return [];
  const { createClient } = await import("./supabase/server");
  const sb = await createClient();

  let query = sb.from("listings").select("*").eq("published", true);
  if (f.city) query = query.eq("city", f.city);
  if (f.type) query = query.eq("type", f.type);
  if (f.minPrice) query = query.gte("rent", f.minPrice);
  if (f.maxPrice) query = query.lte("rent", f.maxPrice);
  if (f.beds) query = query.gte("bedrooms", f.beds);
  if (f.verifiedOnly) query = query.contains("verification", ["inspected"]);
  if (f.q) query = query.or(`title.ilike.%${f.q}%,area.ilike.%${f.q}%`);

  const { data } = await query.order("created_at", { ascending: false });
  return (data ?? []).map(mapListing);
}

export async function loadListing(id: string): Promise<Listing | undefined> {
  if (!hasSupabase()) return undefined;
  const { createClient } = await import("./supabase/server");
  const sb = await createClient();
  const { data } = await sb
    .from("listings")
    .select("*")
    .eq("id", id)
    .eq("published", true)
    .single();
  return data ? mapListing(data) : undefined;
}

export async function loadSimilar(
  listing: Listing,
  limit = 3,
): Promise<Listing[]> {
  if (!hasSupabase()) return [];
  const { createClient } = await import("./supabase/server");
  const sb = await createClient();
  const { data } = await sb
    .from("listings")
    .select("*")
    .eq("published", true)
    .eq("city", listing.city)
    .neq("id", listing.id)
    .limit(limit);
  return (data ?? []).map(mapListing);
}
