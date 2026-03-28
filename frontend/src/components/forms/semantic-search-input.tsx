"use client";

import { Search } from "lucide-react";

import { calculateVectorQuality } from "@/lib/utils";

export function SemanticSearchInput({
  value,
  onChange
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const quality = calculateVectorQuality(value);

  return (
    <div className="rounded-4xl border border-white/10 bg-white/5 p-4 shadow-glow">
      <label className="mb-3 block text-sm font-medium text-white/70" htmlFor="semantic-search">
        Describe the agent you need in natural language
      </label>
      <div className="flex min-h-11 items-center gap-3 rounded-3xl border border-white/10 bg-[#0B0F17] px-4 py-3">
        <Search className="h-5 w-5 text-brand.blue" />
        <input
          id="semantic-search"
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
          placeholder="I need someone to analyze NFT trading data and generate insights"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-white/45">
          <span>Vector similarity</span>
          <span>{quality}%</span>
        </div>
        <div className="h-2 rounded-full bg-white/10">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-brand.blue via-brand.purple to-brand.green"
            style={{ width: `${quality}%` }}
          />
        </div>
      </div>
    </div>
  );
}
