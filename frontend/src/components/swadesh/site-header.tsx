"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, Sparkles, User, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

const navLinks = [
  { href: "/products", label: "Shop" },
  { href: "/curator", label: "Curator" },
  { href: "/rewards", label: "Rewards" },
  { href: "/studio", label: "Seller Studio" }
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const cart = useAppStore((state) => state.cart);
  const user = useAppStore((state) => state.user);
  const setCartOpen = useAppStore((state) => state.setCartOpen);
  const setAiOpen = useAppStore((state) => state.setAiOpen);

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-brand.brass/20 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open navigation"
              className="inline-flex h-11 w-11 items-center justify-center border border-brand.brass/25 bg-brand.indigo/70 text-brand.ivory md:hidden"
              type="button"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="font-display text-3xl italic tracking-tight text-brand.ivory">
              SwadeshCart
            </Link>
          </div>

          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium uppercase tracking-[0.24em] text-brand.ivory/72 transition hover:text-brand.turmeric"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/products?q=made%20in%20india"
              className="inline-flex h-11 w-11 items-center justify-center border border-brand.brass/25 bg-brand.clove text-brand.ivory transition hover:border-brand.turmeric"
              aria-label="Search products"
            >
              <Search className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="hidden h-11 items-center gap-2 border border-brand.terracotta bg-brand.terracotta px-4 text-xs font-semibold uppercase tracking-[0.2em] text-brand.ivory transition hover:translate-x-[2px] hover:-translate-y-[2px] md:inline-flex"
            >
              <Sparkles className="h-4 w-4" />
              Desi Curator
            </button>
            <Link
              href="/profile"
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center border border-brand.brass/25 bg-brand.clove text-brand.ivory transition hover:border-brand.turmeric",
                user && "border-brand.turmeric/60"
              )}
              aria-label="Profile"
            >
              <User className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex h-11 w-11 items-center justify-center border border-brand.brass/25 bg-brand.clove text-brand.ivory transition hover:border-brand.turmeric"
              aria-label="Cart"
            >
              <ShoppingBag className="h-4 w-4" />
              {itemCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-brand.turmeric px-1 text-[10px] font-bold text-brand.indigo">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <div className={`fixed inset-0 z-50 md:hidden ${mobileOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-black/55 transition ${mobileOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setMobileOpen(false)} />
        <aside className={`absolute left-0 top-0 h-full w-[88%] max-w-sm border-r border-brand.brass/20 bg-[#11131a] p-5 transition-transform ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between">
            <p className="font-display text-3xl italic text-brand.ivory">SwadeshCart</p>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center border border-brand.brass/25 text-brand.ivory"
              onClick={() => setMobileOpen(false)}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-8 grid gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border border-brand.brass/20 px-4 py-4 text-sm uppercase tracking-[0.2em] text-brand.ivory/80"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/policy/privacy-policy"
              onClick={() => setMobileOpen(false)}
              className="border border-brand.brass/20 px-4 py-4 text-sm uppercase tracking-[0.2em] text-brand.ivory/80"
            >
              Privacy
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
