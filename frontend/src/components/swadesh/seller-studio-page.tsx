"use client";

import { startTransition, useEffect, useState } from "react";
import { Check, Clock3, RefreshCw, Store, X } from "lucide-react";
import { toast } from "sonner";

import { getSellerQueue, updateSellerApproval } from "@/lib/api";
import type { SellerReview } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const statusFilters: Array<{ value: "all" | SellerReview["verification_status"]; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" }
];

export function SellerStudioPage({ initialSellers }: { initialSellers: SellerReview[] }) {
  const [sellers, setSellers] = useState(initialSellers);
  const [status, setStatus] = useState<"all" | SellerReview["verification_status"]>("all");
  const [notesBySeller, setNotesBySeller] = useState<Record<string, string>>({});
  const [pendingSellerId, setPendingSellerId] = useState<string | null>(null);

  useEffect(() => {
    startTransition(() => {
      void getSellerQueue(status === "all" ? undefined : status)
        .then((response) => {
          setSellers(response);
        })
        .catch(() => undefined);
    });
  }, [status]);

  const counts = sellers.reduce(
    (acc, seller) => {
      acc[seller.verification_status] += 1;
      return acc;
    },
    { pending: 0, approved: 0, rejected: 0 }
  );

  async function handleDecision(seller: SellerReview, approved: boolean) {
    setPendingSellerId(seller.id);
    const note = notesBySeller[seller.id] ?? seller.approval_notes ?? "";

    try {
      const result = await updateSellerApproval(seller.id, { approved, notes: note || undefined });
      setSellers((current) =>
        current.map((item) =>
          item.id === seller.id
            ? {
                ...item,
                verification_status: result.status,
                approval_notes: note,
                approved_at: approved ? new Date().toISOString() : null
              }
            : item
        )
      );
      toast.success(`${seller.display_name} ${approved ? "approved" : "rejected"}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Seller status could not be updated.");
    } finally {
      setPendingSellerId(null);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
      <section className="grid gap-8 border border-brand.brass/20 bg-black/10 p-6 md:p-8 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <p className="text-xs uppercase tracking-[0.28em] text-brand.turmeric">Seller operations</p>
          <h1 className="max-w-4xl font-display text-6xl italic leading-[0.95] text-brand.ivory md:text-7xl">
            Review artisan storefronts before they enter the marketplace.
          </h1>
          <p className="max-w-2xl text-base leading-8 text-brand.ivory/72 md:text-lg">
            Seller Studio gives your team a simple approval queue for Made in India verification, compliance notes,
            and launch readiness across artisan brands.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="border border-brand.brass/20 bg-brand.clove/75 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Pending</p>
            <p className="mt-3 font-display text-4xl italic text-brand.ivory">{counts.pending}</p>
          </div>
          <div className="border border-brand.brass/20 bg-brand.clove/75 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Approved</p>
            <p className="mt-3 font-display text-4xl italic text-brand.ivory">{counts.approved}</p>
          </div>
          <div className="border border-brand.brass/20 bg-brand.clove/75 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">Rejected</p>
            <p className="mt-3 font-display text-4xl italic text-brand.ivory">{counts.rejected}</p>
          </div>
        </div>
      </section>

      <section className="mt-12">
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-brand.turmeric">Approval queue</p>
            <h2 className="font-display text-5xl italic text-brand.ivory">Merchant review workflow.</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {statusFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatus(filter.value)}
                className={`px-4 py-3 text-xs uppercase tracking-[0.2em] ${
                  status === filter.value ? "bg-brand.turmeric text-brand.indigo" : "border border-brand.brass/25 text-brand.ivory/72"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5">
          {sellers.map((seller) => {
            const noteValue = notesBySeller[seller.id] ?? seller.approval_notes ?? "";
            const waiting = pendingSellerId === seller.id;

            return (
              <article key={seller.id} className="grid gap-5 border border-brand.brass/20 bg-brand.clove/65 p-5 xl:grid-cols-[0.92fr_1.08fr]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-brand.ivory/55">{seller.state}</p>
                      <h3 className="mt-2 font-display text-4xl italic text-brand.ivory">{seller.display_name}</h3>
                    </div>
                    <div className="border border-brand.brass/20 px-3 py-2 text-[10px] uppercase tracking-[0.24em] text-brand.turmeric">
                      {seller.verification_status}
                    </div>
                  </div>

                  <div className="grid gap-3 text-sm text-brand.ivory/68 md:grid-cols-2">
                    <div className="border border-brand.brass/20 bg-black/10 p-4">
                      <Store className="mb-3 h-5 w-5 text-brand.turmeric" />
                      <p>{seller.slug}</p>
                    </div>
                    <div className="border border-brand.brass/20 bg-black/10 p-4">
                      <Clock3 className="mb-3 h-5 w-5 text-brand.turmeric" />
                      <p>Submitted {formatDate(seller.created_at)}</p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="border border-brand.brass/20 bg-black/10 p-4 text-sm text-brand.ivory/68">
                      <p className="text-xs uppercase tracking-[0.22em] text-brand.ivory/52">Catalog readiness</p>
                      <p className="mt-3 font-semibold text-brand.ivory">{seller.product_count} product drafts linked</p>
                    </div>
                    <div className="border border-brand.brass/20 bg-black/10 p-4 text-sm text-brand.ivory/68">
                      <p className="text-xs uppercase tracking-[0.22em] text-brand.ivory/52">Last approval</p>
                      <p className="mt-3 font-semibold text-brand.ivory">
                        {seller.approved_at ? formatDate(seller.approved_at) : "Pending review"}
                      </p>
                    </div>
                  </div>

                  <label className="grid gap-2 text-sm text-brand.ivory/72">
                    Review notes
                    <textarea
                      value={noteValue}
                      onChange={(event) =>
                        setNotesBySeller((current) => ({
                          ...current,
                          [seller.id]: event.target.value
                        }))
                      }
                      className="min-h-28 border border-brand.brass/20 bg-black/10 px-4 py-4 text-brand.ivory outline-none"
                      placeholder="Add GST, MSME, artisan-card, or catalog readiness notes..."
                    />
                  </label>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={waiting}
                      onClick={() => void handleDecision(seller, true)}
                      className="inline-flex items-center gap-2 bg-brand.terracotta px-5 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-brand.ivory disabled:opacity-60"
                    >
                      {waiting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                      Approve Seller
                    </button>
                    <button
                      type="button"
                      disabled={waiting}
                      onClick={() => void handleDecision(seller, false)}
                      className="inline-flex items-center gap-2 border border-brand.ivory px-5 py-4 text-sm font-semibold uppercase tracking-[0.2em] text-brand.ivory disabled:opacity-60"
                    >
                      <X className="h-4 w-4" />
                      Reject Seller
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
