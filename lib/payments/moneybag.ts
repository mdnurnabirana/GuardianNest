/**
 * Moneybag (Bangladesh) hosted checkout client. Server only.
 * Docs: https://developers.moneybag.com.bd/docs
 */
import { createHmac, randomBytes, timingSafeEqual } from "crypto";

const SANDBOX = "https://sandbox.api.moneybag.com.bd";

function config() {
  const apiKey = process.env.MONEYBAG_API_KEY;
  if (!apiKey) return null;
  return { apiKey, baseUrl: (process.env.MONEYBAG_BASE_URL || SANDBOX).replace(/\/$/, "") };
}

export const moneybagConfigured = () => config() !== null;

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const cfg = config();
  if (!cfg) throw new Error("Moneybag is not configured");
  const res = await fetch(`${cfg.baseUrl}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", "X-Merchant-API-Key": cfg.apiKey },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(`Moneybag ${res.status}: ${JSON.stringify(body?.detail ?? body?.message ?? null)}`);
  }
  return body.data as T;
}

/** order_id carries the booking id (10-36 chars) so a verified payment names its own booking. */
export const newOrderId = (bookingId: string) => `gn-${bookingId}-${randomBytes(3).toString("hex")}`;
export const bookingIdFromOrder = (orderId: string) => /^gn-([0-9a-f]{24})-[0-9a-f]{6}$/.exec(orderId)?.[1] ?? null;

export interface CheckoutInput {
  order_id: string;
  order_amount: string;
  order_description: string;
  currency: "BDT";
  success_url: string;
  fail_url: string;
  cancel_url: string;
  ipn_url?: string;
  customer: { name: string; email: string; phone: string };
}

export const createCheckout = (input: CheckoutInput) =>
  call<{ checkout_url: string; session_id: string }>("/api/v2/payments/checkout", {
    method: "POST",
    body: JSON.stringify(input),
  });

export interface Verification {
  transaction_id: string;
  order_id: string;
  amount: string;
  currency: string;
  status: string;
  verified: boolean;
  payment_method?: string;
}

export const verifyTransaction = (transactionId: string) =>
  call<Verification>(`/api/v2/payments/verify/${encodeURIComponent(transactionId)}`);

/** The docs publish no status list, so fail closed: verified AND a known success word. */
export const isPaid = (v: Verification) => v.verified === true && /^(success|successful|paid|completed)$/i.test(v.status);

/** X-Webhook-Signature = "sha256=" + HMAC-SHA256(secret, `${timestamp}.${rawBody}`). */
export function validWebhookSignature(rawBody: string, signature: string, timestamp: string, secret: string) {
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300 || !Number(timestamp)) return false;
  const expected = Buffer.from(`sha256=${createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex")}`);
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
