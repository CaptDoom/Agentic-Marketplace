import Link from "next/link";

const legalLinks = [
  { label: "Shop All", href: "/products" },
  { label: "Desi Curator", href: "/curator" },
  { label: "State Rewards", href: "/rewards" },
  { label: "Seller Studio", href: "/studio" },
  { label: "Country of Origin", href: "/products" }
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-brand.brass/20 bg-black/20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:grid-cols-[1.4fr_1fr] md:px-6">
        <div>
          <p className="font-display text-3xl italic text-brand.ivory">Heritage stories with premium Indian intent.</p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-brand.ivory/70">
            SwadeshCart curates verified Made in India labels across fashion, beauty, food, and wellness with a tactile,
            provenance-first shopping experience.
          </p>
        </div>
        <div className="grid gap-3 text-sm text-brand.ivory/70">
          {legalLinks.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-brand.turmeric">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
