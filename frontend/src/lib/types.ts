export type Product = {
  id: string;
  slug: string;
  name: string;
  subtitle?: string | null;
  category: string;
  state: string;
  price_paise: number;
  compare_at_paise?: number | null;
  rating_average: number;
  review_count: number;
  primary_image_url: string;
  primary_video_url?: string | null;
  country_of_origin: string;
  seller_name: string;
  has_ar: boolean;
  has_video: boolean;
  is_gi_tagged: boolean;
  is_organic: boolean;
  badges: string[];
};

export type MediaItem = {
  id: string;
  media_type: string;
  url: string;
  alt_text?: string | null;
  is_primary: boolean;
};

export type ProvenanceEntry = {
  id: string;
  stage_name: string;
  location: string;
  artisan_name?: string | null;
  image_url?: string | null;
  video_url?: string | null;
  description?: string | null;
  sort_order: number;
};

export type ProductDetail = Product & {
  description: string;
  colors: string[];
  sizes: string[];
  trust_notes: string[];
  provenance_summary: ProvenanceEntry[];
  media: MediaItem[];
};

export type ProductsResponse = {
  items: Product[];
  total: number;
  page: number;
  page_size: number;
};

export type DiscoverResponse = {
  explanation: string;
  products: Product[];
  trace: {
    response_ms: number;
    mode: string;
    only_made_in_india: boolean;
  };
};

export type DiscoverStreamState = {
  explanation: string;
  products: Product[];
  trace?: DiscoverResponse["trace"];
  statusMessage?: string;
};

export type UserProfile = {
  id: string;
  phone: string;
  full_name?: string | null;
  email?: string | null;
};

export type BadgeItem = {
  state_code: string;
  state_name: string;
  unlocked_at?: string | null;
};

export type Achievement = {
  achievement_key: string;
  title: string;
  description: string;
  reward: string;
  status: "unlocked" | "claimed";
  unlocked_at?: string | null;
  claimed_at?: string | null;
};

export type BadgeResponse = {
  unlocked_states: BadgeItem[];
  achievements: Achievement[];
  unlocked_count: number;
  next_reward: string;
};

export type OrderSummary = {
  id: string;
  status: "pending" | "paid" | "failed" | "cancelled";
  subtotal_paise: number;
  shipping_paise: number;
  discount_paise: number;
  gst_paise: number;
  total_paise: number;
  razorpay_order_id?: string | null;
  payment_reference?: string | null;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type SellerReview = {
  id: string;
  display_name: string;
  slug: string;
  state: string;
  verification_status: "pending" | "approved" | "rejected";
  approval_notes?: string | null;
  approved_at?: string | null;
  created_at: string;
  product_count: number;
};
