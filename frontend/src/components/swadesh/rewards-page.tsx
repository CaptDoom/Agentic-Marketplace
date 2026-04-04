import Link from "next/link";
import { ArrowRight, Gift, MapPinned, Medal } from "lucide-react";

import { StateBadgeGrid } from "@/components/swadesh/state-badge-grid";
import type { BadgeResponse, Product } from "@/lib/types";
import { formatInr } from "@/lib/utils";

const rewardSteps = [
  {
    title: "Collect states",
    description: "Each purchase unlocks the product’s state of origin and advances your collection."
  },
  {
    title: "Unlock milestones",
    description: "Hit progress thresholds to earn discounts, drops, and regional edit access."
  },
  {
    title: "Shop by story",
    description: "Use the map of unlocked states to explore deeper artisan narratives."
  }
];

export function RewardsPage({ badgeData, featuredProducts }: { badgeData: BadgeResponse; featuredProducts: Product[] }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <section className="grid gap-8 border border-brand.brass/20 bg-black/10 p-6 md:p-8 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.28em] text-brand.turmeric">State Decathlon</p>
          <h1 className="max-w-4xl font-display text-6xl italic leading-[0.95] text-brand.ivory md:text-7xl">
            Turn every order into a map of Indian craftsmanship.
          </h1>
          <p className="max-w-2xl text-base leading-8 text-brand.ivory/72 md:text-lg">
            SwadeshCart rewards discovery, not just checkout. Unlock states, stack milestone rewards, and build a
            collector profile around the regions you support.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="border border-brand.brass/20 bg-brand.clove/75 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Unlocked</p>
              <p className="mt-3 font-display text-4xl italic text-brand.ivory">{badgeData.unlocked_count}</p>
              <p className="mt-2 text-sm text-brand.ivory/65">states collected</p>
            </div>
            <div className="border border-brand.brass/20 bg-brand.clove/75 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Next reward</p>
              <p className="mt-3 text-base leading-7 text-brand.ivory">{badgeData.next_reward}</p>
            </div>
            <div className="border border-brand.brass/20 bg-brand.clove/75 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Achievements</p>
              <p className="mt-3 font-display text-4xl italic text-brand.ivory">{badgeData.achievements.length}</p>
              <p className="mt-2 text-sm text-brand.ivory/65">active milestones</p>
            </div>
          </div>
        </div>

        <div className="accent-panel p-6">
          <p className="text-xs uppercase tracking-[0.24em] text-brand.turmeric">Program flow</p>
          <div className="mt-6 space-y-5">
            {rewardSteps.map((step, index) => (
              <div key={step.title} className="grid grid-cols-[42px_1fr] gap-4">
                <div className="flex h-10 w-10 items-center justify-center border border-brand.turmeric/50 text-sm font-semibold text-brand.turmeric">
                  0{index + 1}
                </div>
                <div>
                  <p className="font-semibold text-brand.ivory">{step.title}</p>
                  <p className="mt-2 text-sm leading-7 text-brand.ivory/68">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-16">
        <StateBadgeGrid badgeData={badgeData} />
      </div>

      <section className="mt-16 grid gap-8 xl:grid-cols-[0.88fr_1.12fr]">
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[0.24em] text-brand.turmeric">Milestones</p>
          <h2 className="font-display text-5xl italic text-brand.ivory">Collector rewards with real utility.</h2>
          <div className="grid gap-4">
            {badgeData.achievements.map((achievement) => (
              <article key={achievement.achievement_key} className="border border-brand.brass/20 bg-black/10 p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-brand.ivory">{achievement.title}</p>
                  <span className="text-[10px] uppercase tracking-[0.24em] text-brand.turmeric">{achievement.status}</span>
                </div>
                <p className="mt-3 text-sm leading-7 text-brand.ivory/68">{achievement.description}</p>
                <p className="mt-4 text-sm font-medium text-brand.ivory">{achievement.reward}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <MapPinned className="h-5 w-5 text-brand.turmeric" />
            <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Where to collect next</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/products/${product.slug}`}
                className="group grid gap-4 border border-brand.brass/20 bg-brand.clove/65 p-4 transition hover:border-brand.turmeric"
              >
                <div
                  className="aspect-[4/3] bg-cover bg-center"
                  style={{
                    backgroundImage: `linear-gradient(180deg, rgba(10, 12, 17, 0.15), rgba(10, 12, 17, 0.55)), url(${product.primary_image_url})`
                  }}
                />
                <div>
                  <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.24em] text-brand.ivory/52">
                    <span>{product.state}</span>
                    <span>{product.badges[0]}</span>
                  </div>
                  <p className="mt-3 font-display text-3xl italic text-brand.ivory">{product.name}</p>
                  <p className="mt-2 text-sm text-brand.ivory/68">{product.subtitle}</p>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm text-brand.ivory">
                  <span>{formatInr(product.price_paise)}</span>
                  <ArrowRight className="h-4 w-4 text-brand.turmeric transition group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="border border-brand.brass/20 bg-black/10 p-4 text-sm text-brand.ivory/68">
              <Gift className="mb-3 h-5 w-5 text-brand.turmeric" />
              Unlock free-shipping and milestone reward thresholds.
            </div>
            <div className="border border-brand.brass/20 bg-black/10 p-4 text-sm text-brand.ivory/68">
              <Medal className="mb-3 h-5 w-5 text-brand.turmeric" />
              Build a collector identity tied to states and categories you support.
            </div>
            <div className="border border-brand.brass/20 bg-black/10 p-4 text-sm text-brand.ivory/68">
              <MapPinned className="mb-3 h-5 w-5 text-brand.turmeric" />
              Explore new regions through curated product recommendations.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
