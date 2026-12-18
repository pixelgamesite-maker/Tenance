import Link from "next/link";
import { naira } from "@/lib/format";
import {
  type Listing,
  type VerificationLevel,
  VERIFICATION_LABEL,
  TYPE_LABEL,
  moveInTotal,
} from "@/lib/listings";

// On-brand placeholder instead of a real (copyrighted) photo. Deterministic
// per listing so cards look intentional, not broken. Swapped for real uploads
// once landlords add photos.
export function PhotoPlaceholder({
  seed,
  label,
  className = "",
}: {
  seed: string;
  label: string;
  className?: string;
}) {
  const hues = [
    "from-[#10273f] to-[#1b3a5b]",
    "from-[#15314e] to-[#2a567f]",
    "from-[#1b3a5b] to-[#f59e42]",
    "from-[#10273f] to-[#8a5300]",
  ];
  const pick = hues[seed.charCodeAt(seed.length - 1) % hues.length];
  return (
    <div
      className={`relative flex items-end bg-gradient-to-br ${pick} ${className}`}
      aria-hidden
    >
      <svg
        className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 text-white/40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
      </svg>
      <span className="relative m-2 rounded bg-black/30 px-2 py-0.5 text-[11px] font-medium text-white">
        {label}
      </span>
    </div>
  );
}

const SHORT_VERIF: Partial<Record<VerificationLevel, string>> = {
  inspected: "Inspected",
  listing_verified: "Verified listing",
  authorized_manager: "Authorized",
  ownership: "Ownership",
  identity: "ID",
};

export function VerificationPills({
  levels,
  limit,
}: {
  levels: VerificationLevel[];
  limit?: number;
}) {
  const shown = limit ? levels.slice(0, limit) : levels;
  return (
    <div className="flex flex-wrap gap-1">
      {shown.map((v) => (
        <span
          key={v}
          className="inline-flex items-center rounded-full bg-ok-bg px-2 py-0.5 text-[11px] font-semibold text-ok"
          title={VERIFICATION_LABEL[v]}
        >
          {SHORT_VERIF[v] ?? VERIFICATION_LABEL[v]}
        </span>
      ))}
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Link
      href={`/listing/${listing.id}`}
      className="group block overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-navy-700"
    >
      <PhotoPlaceholder
        seed={listing.id}
        label={TYPE_LABEL[listing.type]}
        className="h-40 w-full"
      />
      <div className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold text-head">{naira(listing.rent)}</p>
          <span className="text-xs text-muted">/ year</span>
        </div>
        <p className="line-clamp-1 text-sm text-text">{listing.title}</p>
        <p className="text-xs text-muted">
          {listing.area}, {listing.city} · {listing.bedrooms} bed ·{" "}
          {listing.bathrooms} bath
        </p>
        <VerificationPills levels={listing.verification} limit={2} />
        {!listing.available && (
          <p className="text-xs font-semibold text-soon">Currently taken</p>
        )}
      </div>
    </Link>
  );
}

// The differentiator: every mandatory charge shown before the tenant commits.
export function FeeBreakdown({ listing }: { listing: Listing }) {
  const rows: Array<[string, number, string?]> = [
    ["Annual rent", listing.rent],
    ["Agreement fee", listing.agreementFee],
    ["Legal fee", listing.legalFee],
    ["Agency fee", listing.agencyFee, "No surprise agent fees"],
  ];
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold text-head">What you&apos;ll pay</h2>
      <table className="mt-3 w-full text-sm">
        <tbody>
          {rows.map(([label, amount, note]) => (
            <tr key={label} className="border-b border-border last:border-0">
              <td className="py-2 text-muted">
                {label}
                {note && (
                  <span className="ml-2 text-xs text-ok">{note}</span>
                )}
              </td>
              <td className="py-2 text-right font-medium text-text">
                {naira(amount)}
              </td>
            </tr>
          ))}
          <tr className="border-t-2 border-border">
            <td className="py-2 font-semibold text-head">Total to move in</td>
            <td className="py-2 text-right font-bold text-head">
              {naira(moveInTotal(listing))}
            </td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-xs text-muted">
        Plus a refundable caution deposit of {naira(listing.cautionDeposit)}.
      </p>
    </div>
  );
}
