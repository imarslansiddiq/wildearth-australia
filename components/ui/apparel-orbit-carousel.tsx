"use client"

import React from "react"
import DishOrbitCarousel, { type Dish } from "@/components/ui/dish-orbit-carousel"

/**
 * Wild Earth Australia - Technical Apparel Orbit Collection
 * High-performance mountain outerwear, technical midlayers, and alpine shirts.
 * Each garment features synchronized theme colors and vector backdrop styling.
 */
export const WILD_EARTH_APPAREL_COLLECTION: Dish[] = [
  {
    title: "BREATHABLE STRETCH",
    subtitle: "SKYLINE BUTTON-UP",
    image: "/assets/garments/arcteryx-beta-lt.webp",
    alt: "Arc'teryx Skyline LS Technical Trail Shirt",
    eyebrow: "#1 Rated Trail Technical Shirt",
    label: "Skyline Oxford",
    rating: 4.9,
    chef: "Arc'teryx Design Team",
    kitchen: "Coast Mountains, Vancouver BC",
    description: "Lightweight Diem™ technical polyester button-down with mechanical stretch, UPF 45+ sun protection, and moisture-wicking quick-dry performance.",
    likes: 342,
    ingredients: ["Diem™ 100% Recycled Poly", "UPF 45+ Sun Rating", "Mechanical Stretch", "Hidden Chest Pocket", "Quick-Dry Tech"],
    accent: "#0284C7"
  },
  {
    title: "ORGANIC COTTON",
    subtitle: "MUSTARD TRAIL TEE",
    image: "/assets/garments/patagonia-granite-crest.webp",
    alt: "Patagonia Organic Cotton Mustard Trail Tee",
    eyebrow: "#2 Most Loved Summer Tee",
    label: "Mustard Trail Tee",
    rating: 4.8,
    chef: "Patagonia Ironclad",
    kitchen: "Ventura, California",
    description: "Built with 100% organic cotton jersey dyed with low-impact dyestuffs for exceptional softness, comfort, and trail-to-tavern versatility.",
    likes: 289,
    ingredients: ["100% Organic Cotton", "Fair Trade Certified", "Taped Shoulder Seams", "PVC-Free Inks", "Low-Impact Dye"],
    accent: "#D97706"
  },
  {
    title: "RECYCLED KNIT",
    subtitle: "MOSS GREEN CARDIGAN",
    image: "/assets/garments/mont-high-country.webp",
    alt: "Mont Alpine Textured Moss Green Cardigan",
    eyebrow: "#3 Cozy Alpine Knitwear",
    label: "Moss Cardigan",
    rating: 4.95,
    chef: "Mont Adventure Equipment",
    kitchen: "Canberra, ACT, Australia",
    description: "Warm, low-bulk button cardigan crafted from recycled textured knit fleece. Engineered for alpine hut evenings and crisp mountain dawns.",
    likes: 412,
    ingredients: ["Recycled Knit Fleece", "Reinforced Button Placket", "Ribbed Hem & Cuffs", "Flatlock Seams", "Low-Impact Dye"],
    accent: "#3F6212"
  },
  {
    title: "THERMAL WAFFLE",
    subtitle: "TERRACOTTA HENLEY",
    image: "/assets/garments/tnf-dryzzle.webp",
    alt: "The North Face Terracotta Waffle Henley",
    eyebrow: "#4 Warm Shoulder-Season Layer",
    label: "Terracotta Henley",
    rating: 4.7,
    chef: "The North Face Summit",
    kitchen: "San Francisco, California",
    description: "Deep thermal waffle knit offering high-loft heat trapping without bulk. Features ribbed cuffs and durable 3-button alpine placket.",
    likes: 231,
    ingredients: ["Thermal Micro-Waffle", "Anti-Chafe Flat Seams", "UPF 40+ Finish", "Recycled Poly-Cotton", "3-Button Placket"],
    accent: "#C2410C"
  },
  {
    title: "HEAVYWEIGHT FLEECE",
    subtitle: "MAESTIQ GREY HOODIE",
    image: "/assets/garments/patagonia-better-sweater.webp",
    alt: "Maestiq Heather Grey Pullover Hoodie",
    eyebrow: "#5 Camp Pullover Fleece",
    label: "Maestiq Hoodie",
    rating: 4.85,
    chef: "Patagonia Trailwear",
    kitchen: "Ventura, California",
    description: "Heavyweight brushed fleece hoodie with reinforced kangaroo handwarmer pocket, dual-layer hood, and ribbed side panels for comfort.",
    likes: 378,
    ingredients: ["360gsm Brushed Fleece", "Reinforced Kangaroo Pocket", "Dual-Layer Hood", "Ribbed Side Gussets", "Fair Trade Sewn"],
    accent: "#475569"
  },
  {
    title: "100% MERINO WOOL",
    subtitle: "CCGATHER BLACK TEE",
    image: "/assets/garments/icebreaker-oasis-200.webp",
    alt: "CCgather Charcoal Black Graphic Merino Tee",
    eyebrow: "#6 Pure Thermal Baselayer",
    label: "CCgather Black Tee",
    rating: 4.9,
    chef: "Icebreaker New Zealand",
    kitchen: "Southern Alps, New Zealand",
    description: "Versatile 100% Merino wool graphic crew tee. Naturally odor-resistant, temperature-regulating, and soft next-to-skin for all adventures.",
    likes: 195,
    ingredients: ["200gm Merino Wool", "Flatlock Seams", "Offset Shoulder Seams", "Natural Odor Control", "Drop Tail Hem"],
    accent: "#1E293B"
  }
]

export default function ApparelOrbitCarousel() {
  return (
    <div className="w-full relative py-12 bg-white">
      <div className="max-w-7xl mx-auto px-4 mb-8 text-center space-y-2">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-orange-100 text-orange-700">
          Wild Earth 360° Apparel Lab
        </span>
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">
          Dynamic Alpine Outerwear Orbit
        </h2>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto">
          Rotate through top-rated technical shirts, expedition midlayers, and merino baselayers engineered for Australian wilderness extremes.
        </p>
      </div>
      <DishOrbitCarousel
        dishes={WILD_EARTH_APPAREL_COLLECTION}
        height="640px"
        loop={true}
        onOrder={(dish) => {
          alert(`Selected: ${dish.label ?? dish.title + " " + dish.subtitle}`)
        }}
      />
    </div>
  )
}
