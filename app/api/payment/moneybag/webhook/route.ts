import { validWebhookSignature } from "@/lib/payments/moneybag";
import { settleMoneybag } from "@/lib/payments/settle";
import { NextResponse, type NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  const secret = process.env.MONEYBAG_WEBHOOK_SECRET;
  const body = await req.text();
  const signature = req.headers.get("x-webhook-signature") ?? "";
  const timestamp = req.headers.get("x-webhook-timestamp") ?? "";
  if (!secret || !validWebhookSignature(body, signature, timestamp, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    const event = JSON.parse(body);
    const transactionId: unknown = event?.data?.transaction_id ?? event?.transaction_id;
    // Re-verified with Moneybag and idempotent, so replays are harmless.
    if (typeof transactionId === "string") await settleMoneybag(transactionId);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Moneybag webhook error:", error);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
