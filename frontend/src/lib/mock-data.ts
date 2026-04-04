import type { BadgeResponse, DiscoverResponse, Product, ProductDetail, ProductsResponse, SellerReview } from "@/lib/types";

const baseProducts: Product[] = [
  {
    id: "p-1",
    slug: "ceramic-indigo-chalice",
    name: "Ceramic Indigo Chalice",
    subtitle: "Jaipur Blue Pottery",
    category: "home-decor",
    state: "Rajasthan",
    price_paise: 345000,
    compare_at_paise: 395000,
    rating_average: 4.8,
    review_count: 128,
    primary_image_url: "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=900&q=80",
    primary_video_url: "https://cdn.coverr.co/videos/coverr-artisan-pottery-1566022296935?download=1080p",
    country_of_origin: "India",
    seller_name: "Jaipur Atelier",
    has_ar: false,
    has_video: true,
    is_gi_tagged: true,
    is_organic: false,
    badges: ["100% Made in India", "GI Certified", "Artisan Video"]
  },
  {
    id: "p-2",
    slug: "crimson-warrior-wrap",
    name: "Crimson Warrior Wrap",
    subtitle: "Naga Handloom",
    category: "fashion",
    state: "Nagaland",
    price_paise: 890000,
    compare_at_paise: 990000,
    rating_average: 4.9,
    review_count: 64,
    primary_image_url: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80",
    primary_video_url: null,
    country_of_origin: "India",
    seller_name: "Naga Tribes",
    has_ar: true,
    has_video: false,
    is_gi_tagged: false,
    is_organic: false,
    badges: ["100% Made in India", "AR Try-On"]
  },
  {
    id: "p-3",
    slug: "sozni-pashmina-wrap",
    name: "Sozni Pashmina Wrap",
    subtitle: "Kashmir Royal",
    category: "fashion",
    state: "Jammu & Kashmir",
    price_paise: 2450000,
    compare_at_paise: 2750000,
    rating_average: 4.9,
    review_count: 39,
    primary_image_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
    primary_video_url: null,
    country_of_origin: "India",
    seller_name: "Kashmir Royal",
    has_ar: false,
    has_video: false,
    is_gi_tagged: false,
    is_organic: false,
    badges: ["100% Made in India", "Heritage Rare"]
  },
  {
    id: "p-4",
    slug: "saffron-wellness-hamper",
    name: "Saffron Wellness Hamper",
    subtitle: "Ayurvedic Ritual Set",
    category: "wellness",
    state: "Kerala",
    price_paise: 520000,
    compare_at_paise: 620000,
    rating_average: 4.7,
    review_count: 82,
    primary_image_url: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=900&q=80",
    primary_video_url: null,
    country_of_origin: "India",
    seller_name: "Malabar Apothecary",
    has_ar: false,
    has_video: true,
    is_gi_tagged: false,
    is_organic: true,
    badges: ["100% Made in India", "Organic", "Artisan Video"]
  }
];

export const mockProductsResponse: ProductsResponse = {
  items: baseProducts,
  total: baseProducts.length,
  page: 1,
  page_size: 12
};

export const mockProductDetails: Record<string, ProductDetail> = Object.fromEntries(
  baseProducts.map((product, index) => [
    product.slug,
    {
      ...product,
      description:
        index % 2 === 0
          ? "An editorial-grade heritage piece with provenance-rich craftsmanship, premium finishing, and a story-led gifting presence."
          : "Crafted in small batches with premium Indian materials and designed for modern heirloom living.",
      colors: ["Turmeric", "Indigo", "Madder Red", "Faded Jade"],
      sizes: product.category === "fashion" ? ["S", "M", "L"] : ["Standard"],
      trust_notes: ["Free shipping >₹5k", "15-day returns", "Secure checkout"],
      provenance_summary: [
        {
          id: `${product.id}-prov-1`,
          stage_name: "Material Sourcing",
          location: product.state,
          artisan_name: "Master Collective",
          description: "Raw materials sourced from verified local partners.",
          sort_order: 1
        },
        {
          id: `${product.id}-prov-2`,
          stage_name: "Hand Finishing",
          location: product.state,
          artisan_name: "Studio Artisan",
          description: "Each piece is finished in a small workshop before dispatch.",
          sort_order: 2
        }
      ],
      media: [
        {
          id: `${product.id}-media-1`,
          media_type: "image",
          url: product.primary_image_url,
          alt_text: product.name,
          is_primary: true
        },
        ...(product.primary_video_url
          ? [
              {
                id: `${product.id}-media-2`,
                media_type: "video",
                url: product.primary_video_url,
                alt_text: `${product.name} artisan film`,
                is_primary: false
              }
            ]
          : [])
      ]
    }
  ])
);

export const mockBadgeResponse: BadgeResponse = {
  unlocked_states: [
    { state_code: "RJ", state_name: "Rajasthan", unlocked_at: new Date().toISOString() },
    { state_code: "NL", state_name: "Nagaland", unlocked_at: new Date().toISOString() }
  ],
  achievements: [
    {
      achievement_key: "state-explorer",
      title: "State Explorer",
      description: "Collect 5 states to unlock 5% off.",
      reward: "5% off unlocked",
      status: "unlocked",
      unlocked_at: new Date().toISOString()
    }
  ],
  unlocked_count: 2,
  next_reward: "3 more states to unlock 5% off unlocked"
};

export const mockDiscoverResponse: DiscoverResponse = {
  explanation: "Sirf verified Made in India picks dikhaye gaye hain, premium gifting aur heritage feel ko dhyan mein rakhkar.",
  products: baseProducts.slice(0, 3),
  trace: {
    response_ms: 420,
    mode: "fallback",
    only_made_in_india: true
  }
};

export const mockSellerQueue: SellerReview[] = [
  {
    id: "seller-1",
    display_name: "Kutch Legacy",
    slug: "kutch-legacy",
    state: "Gujarat",
    verification_status: "pending",
    approval_notes: "GST received. Awaiting MSME validation.",
    approved_at: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    product_count: 4
  },
  {
    id: "seller-2",
    display_name: "Malabar Apothecary",
    slug: "malabar-apothecary",
    state: "Kerala",
    verification_status: "approved",
    approval_notes: "Organic sourcing documents verified.",
    approved_at: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 52).toISOString(),
    product_count: 7
  },
  {
    id: "seller-3",
    display_name: "Naga Tribes",
    slug: "naga-tribes",
    state: "Nagaland",
    verification_status: "rejected",
    approval_notes: "Upload artisan identity documents to continue.",
    approved_at: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 70).toISOString(),
    product_count: 2
  }
];
