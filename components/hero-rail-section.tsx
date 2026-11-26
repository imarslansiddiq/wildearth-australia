"use client";

import React from "react";
import ClothingRailHero from "@/components/ui/product-rail-gallery";
import { WILD_EARTH_RAIL_ITEMS } from "@/components/ui/demo";
import { Compass, ShieldCheck, Truck, RotateCcw, MapPin } from "lucide-react";

export function WildEarthHeroRailSection() {
  return (
    <section className="relative w-full overflow-hidden bg-brand-dark text-slate-100">
      {/* Top Banner Feature Bar */}
      <div className="border-b border-white/10 bg-brand-forest/60 px-4 py-2 text-xs font-medium text-emerald-300 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-white">2026 APPAREL RAIL</span>
            <span>· Inspect weather-sealed rainwear & alpine layers on the rack</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-slate-300">
            <span className="flex items-center gap-1"><Truck className="size-3.5 text-orange-400" /> Free Shipping &gt; $99</span>
            <span className="flex items-center gap-1"><RotateCcw className="size-3.5 text-emerald-400" /> 80 Day Returns</span>
            <span className="flex items-center gap-1"><MapPin className="size-3.5 text-orange-400" /> Burleigh & Skygate</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Rail Hero */}
      <ClothingRailHero
        items={WILD_EARTH_RAIL_ITEMS}
        hanger="wood"
        eyebrow="Wild Earth Outerwear Edit · 2026 Season"
        heading="Drag, Turn, and Inspect Our Alpine Gear on the Rail"
        caption="Swipe along the rail to spin each technical jacket. Lift any garment to inspect the back face and seam sealing."
        autoplay={true}
        interval={3200}
        action={
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="#products"
              className="flex items-center gap-2 rounded-xl bg-orange-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-orange-600/30 transition-all hover:bg-orange-500 hover:-translate-y-0.5"
            >
              <Compass className="size-4" />
              <span>Explore All Technical Jackets</span>
            </a>
            <a
              href="#stores-section"
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all hover:bg-white/15"
            >
              <ShieldCheck className="size-4 text-emerald-400" />
              <span>In-Store Fitting at Burleigh Heads</span>
            </a>
          </div>
        }
      />
    </section>
  );
}

export default WildEarthHeroRailSection;
