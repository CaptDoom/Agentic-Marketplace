"use client";

import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export function RatingInput({
  value,
  onChange
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: 5 }, (_, index) => index + 1).map((star) => (
        <button
          key={star}
          type="button"
          aria-label={`Rate ${star} stars`}
          onClick={() => onChange(star)}
          className="min-h-11 min-w-11 rounded-full border border-white/10 bg-white/5 transition hover:border-brand.amber/40"
        >
          <Star className={cn("mx-auto h-5 w-5", value >= star ? "fill-brand.amber text-brand.amber" : "text-white/35")} />
        </button>
      ))}
    </div>
  );
}
