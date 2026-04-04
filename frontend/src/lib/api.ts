import { mockBadgeResponse, mockDiscoverResponse, mockProductDetails, mockProductsResponse, mockSellerQueue } from "@/lib/mock-data";
import type {
  BadgeResponse,
  DiscoverResponse,
  DiscoverStreamState,
  OrderSummary,
  Product,
  ProductDetail,
  ProductsResponse,
  ProvenanceEntry,
  SellerReview,
  UserProfile
} from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api";

type RequestOptions = RequestInit & {
  fallback?: unknown;
};

async function requestJson<T>(path: string, options: RequestOptions = {}): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {})
      },
      cache: "no-store"
    });
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (typeof options.fallback !== "undefined") {
      return options.fallback as T;
    }
    throw error;
  }
}

export async function getProducts(query?: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (typeof value !== "undefined" && value !== "") {
      params.set(key, String(value));
    }
  });
  return requestJson<ProductsResponse>(`/products${params.size ? `?${params.toString()}` : ""}`, {
    fallback: mockProductsResponse
  });
}

export async function getProduct(slug: string) {
  return requestJson<ProductDetail>(`/products/${slug}`, {
    fallback: mockProductDetails[slug] ?? Object.values(mockProductDetails)[0]
  });
}

export async function getProductProvenance(slug: string) {
  const product = mockProductDetails[slug] ?? Object.values(mockProductDetails)[0];
  return requestJson<ProvenanceEntry[]>(`/products/${slug}/provenance`, { fallback: product.provenance_summary });
}

export async function discoverProducts(query: string, token?: string) {
  return requestJson<DiscoverResponse>("/ai/discover", {
    method: "POST",
    body: JSON.stringify({ query }),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    fallback: {
      ...mockDiscoverResponse,
      trace: { ...mockDiscoverResponse.trace, response_ms: 380 }
    }
  });
}

type StreamHandlers = {
  onStatus?: (message: string) => void;
  onExplanationChunk?: (chunk: string) => void;
  onProduct?: (product: Product) => void;
  onComplete?: (result: DiscoverResponse) => void;
};

export async function discoverProductsStream(query: string, handlers: StreamHandlers, token?: string, signal?: AbortSignal) {
  try {
    const response = await fetch(`${API_BASE_URL}/ai/discover/stream`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ query }),
      signal
    });

    if (!response.ok || !response.body) {
      throw new Error(`Stream failed: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      while (buffer.includes("\n\n")) {
        const boundary = buffer.indexOf("\n\n");
        const rawEvent = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        const eventLine = rawEvent.split("\n").find((line) => line.startsWith("event:"));
        const dataLine = rawEvent.split("\n").find((line) => line.startsWith("data:"));
        if (!eventLine || !dataLine) continue;

        const eventName = eventLine.replace("event:", "").trim();
        const payload = JSON.parse(dataLine.replace("data:", "").trim()) as
          | { message: string }
          | { chunk: string }
          | Product
          | DiscoverResponse;

        if (eventName === "status" && "message" in payload) {
          handlers.onStatus?.(payload.message);
        } else if (eventName === "explanation_chunk" && "chunk" in payload) {
          handlers.onExplanationChunk?.(payload.chunk);
        } else if (eventName === "product" && "slug" in payload) {
          handlers.onProduct?.(payload);
        } else if (eventName === "complete" && "trace" in payload) {
          handlers.onComplete?.(payload);
        }
      }
    }
  } catch {
    if (signal?.aborted) {
      return;
    }
    handlers.onStatus?.("Using local curator fallback...");
    const explanationWords = mockDiscoverResponse.explanation.split(" ");
    for (const word of explanationWords) {
      handlers.onExplanationChunk?.(`${word} `);
      await new Promise((resolve) => window.setTimeout(resolve, 25));
    }
    for (const product of mockDiscoverResponse.products) {
      handlers.onProduct?.(product);
      await new Promise((resolve) => window.setTimeout(resolve, 70));
    }
    handlers.onComplete?.(mockDiscoverResponse);
  }
}

export async function requestOtp(phone: string) {
  return requestJson<{ status: string; expires_in: number; dev_code?: string }>("/auth/otp/request", {
    method: "POST",
    body: JSON.stringify({ phone, channel: "sms" }),
    fallback: { status: "otp_sent", expires_in: 300, dev_code: "123456" }
  });
}

export async function verifyOtp(phone: string, code: string, fullName: string) {
  return requestJson<{ access_token: string; expires_in: number; user: UserProfile }>("/auth/otp/verify", {
    method: "POST",
    body: JSON.stringify({ phone, code, full_name: fullName }),
    fallback: {
      access_token: "demo-token",
      expires_in: 604800,
      user: { id: "demo-user", phone, full_name: fullName, email: null }
    }
  });
}

export async function getProfile(token?: string) {
  return requestJson<UserProfile>("/user/profile", {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    fallback: { id: "demo-user", phone: "9999999999", full_name: "Aanya Mehta", email: "aanya@example.com" }
  });
}

export async function getBadges(token?: string) {
  return requestJson<BadgeResponse>("/user/badges", {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    fallback: mockBadgeResponse
  });
}

export async function createOrder(payload: unknown, token?: string) {
  return requestJson<OrderSummary>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    fallback: {
      id: "demo-order",
      status: "pending",
      subtotal_paise: 1230000,
      shipping_paise: 0,
      discount_paise: 50000,
      gst_paise: 59000,
      total_paise: 1239000,
      razorpay_order_id: "order_demo123",
      payment_reference: "demo-ref"
    }
  });
}

export async function getSellerQueue(status?: SellerReview["verification_status"]) {
  const params = new URLSearchParams();
  if (status) {
    params.set("status", status);
  }

  return requestJson<SellerReview[]>(`/admin/sellers${params.size ? `?${params.toString()}` : ""}`, {
    fallback: status ? mockSellerQueue.filter((seller) => seller.verification_status === status) : mockSellerQueue
  });
}

export async function updateSellerApproval(sellerId: string, payload: { approved: boolean; notes?: string }) {
  return requestJson<{ status: SellerReview["verification_status"]; seller_id: string }>(`/admin/sellers/${sellerId}/approval`, {
    method: "POST",
    body: JSON.stringify(payload),
    fallback: {
      status: payload.approved ? "approved" : "rejected",
      seller_id: sellerId
    }
  });
}
