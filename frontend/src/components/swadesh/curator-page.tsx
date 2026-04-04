"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Loader2, Sparkles, Wand2 } from "lucide-react";

import { discoverProducts } from "@/lib/api";
import type { DiscoverResponse, Product } from "@/lib/types";
import { formatInr } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const promptSuggestions = [
  "Premium housewarming decor under 8000",
  "Made in India wellness gifting for founders",
  "Wedding return gifts with artisan stories"
];

export function CuratorPage({ featuredProducts }: { featuredProducts: Product[] }) {
  const authToken = useAppStore((state) => state.authToken);
  const [query, setQuery] = useState(promptSuggestions[0]);
  const [result, setResult] = useState<DiscoverResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function runQuery(nextQuery: string) {
    setLoading(true);
    setQuery(nextQuery);
    const response = await discoverProducts(nextQuery, authToken ?? undefined);
    setResult(response);
    setLoading(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) return;
    await runQuery(query.trim());
  }

  const renderedProducts = result?.products?.length ? result.products : featuredProducts;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <section className="grid gap-8 overflow-hidden border border-brand.brass/20 bg-hero-texture p-6 md:p-8 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.28em] text-brand.turmeric">AI discovery workflow</p>
          <h1 className="max-w-4xl font-display text-6xl italic leading-[0.95] text-brand.ivory md:text-7xl">
            Ask like a shopper. Curate like a premium bazaar editor.
          </h1>
          <p className="max-w-2xl text-base leading-8 text-brand.ivory/72 md:text-lg">
            Desi Curator turns gifting intent, occasion cues, price ceilings, and regional preferences into verified
            Made in India recommendations with explainable reasoning.
          </p>

          <form className="grid gap-4" onSubmit={handleSubmit}>
            <textarea
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Describe the person, occasion, mood, price, and state preference..."
              className="min-h-36 w-full border border-brand.brass/25 bg-black/15 px-5 py-5 text-base text-brand.ivory outline-none placeholder:text-brand.ivory/38 focus:border-brand.turmeric"
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-brand.terracotta px-6 py-4 text-sm font-semibold uppercase tracking-[0.22em] text-brand.ivory"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Curate Recommendations
              </button>
              <Link
                href="/products"
                className="inline-flex items-center border border-brand.ivory px-6 py-4 text-sm font-semibold uppercase tracking-[0.22em] text-brand.ivory"
              >
                Browse Catalog
              </Link>
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            {promptSuggestions.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void runQuery(prompt)}
                className="border border-brand.brass/25 px-3 py-2 text-xs uppercase tracking-[0.2em] text-brand.ivory/72 transition hover:border-brand.turmeric hover:text-brand.ivory"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="accent-panel flex flex-col justify-between p-6">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-brand.turmeric">How it works</p>
            <div className="mt-6 space-y-5 text-sm leading-7 text-brand.ivory/74">
              <div>
                <p className="font-semibold text-brand.ivory">1. Intent extraction</p>
                <p>Capture budget, occasion, category, cultural tone, and gifting urgency from natural language.</p>
              </div>
              <div>
                <p className="font-semibold text-brand.ivory">2. Made-in-India filtering</p>
                <p>Restrict the result set to approved Indian-origin products with provenance and quality signals.</p>
              </div>
              <div>
                <p className="font-semibold text-brand.ivory">3. Explainable picks</p>
                <p>Return a concise rationale the user can trust, not just a list of products.</p>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-brand.brass/20 pt-5">
            <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Current mode</p>
            <div className="mt-3 flex items-center gap-3">
              <Wand2 className="h-5 w-5 text-brand.turmeric" />
              <p className="text-sm text-brand.ivory/78">
                {result ? `${result.trace.mode} response in ${result.trace.response_ms}ms` : "Ready for natural-language curation"}
              </p>
            </div>
            {result ? <p className="mt-4 text-sm leading-7 text-brand.ivory/72">{result.explanation}</p> : null}
          </div>
        </div>
      </section>

      <section className="mt-16">
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-brand.turmeric">Curated result set</p>
            <h2 className="font-display text-5xl italic text-brand.ivory">Recommendations with provenance.</h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-brand.ivory/62">
            Every recommendation routes directly into a product detail page with artisan context, pricing, and trust
            notes.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {renderedProducts.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              className="group grid gap-5 border border-brand.brass/20 bg-black/10 p-5 transition duration-300 hover:-translate-y-1 hover:border-brand.turmeric"
            >
              <div
                className="aspect-[4/5] bg-cover bg-center"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(10, 12, 17, 0.1), rgba(10, 12, 17, 0.5)), url(${product.primary_image_url})`
                }}
              />
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-[0.24em] text-brand.ivory/55">
                  <span>{product.state}</span>
                  <span>{product.seller_name}</span>
                </div>
                <div>
                  <p className="font-display text-3xl italic text-brand.ivory">{product.name}</p>
                  <p className="mt-2 text-sm text-brand.ivory/62">{product.subtitle}</p>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-brand.ivory">{formatInr(product.price_paise)}</p>
                  <span className="text-xs uppercase tracking-[0.2em] text-brand.turmeric transition group-hover:translate-x-1">
                    View Story
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
