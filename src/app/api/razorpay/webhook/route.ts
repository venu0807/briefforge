import { NextResponse } from "next/server";
import crypto from "crypto";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const text = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 401 });
  }

  const expected = crypto.createHmac("sha256", secret).update(text).digest();
  const sig = Buffer.from(signature, "hex");
  if (sig.length !== expected.length || !crypto.timingSafeEqual(sig, expected)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(text);
  const sql = neon(process.env.DATABASE_URL!);

  const userId =
    event.payload.payment?.entity?.notes?.userId ||
    event.payload.subscription?.entity?.notes?.userId;

  if (!userId) return NextResponse.json({ received: true });

  if (event.event === "payment.captured") {
    const receipt = event.payload.payment.entity.receipt || "";
    const plan = receipt?.startsWith("starter") ? "starter" : "pro";
    await sql`
      INSERT INTO subscriptions (user_id, plan_id, status)
      VALUES (${userId}, ${plan}, 'active')
      ON CONFLICT (user_id)
      DO UPDATE SET plan_id = ${plan}, status = 'active', updated_at = NOW()
    `;
  }

  if (event.event === "subscription.activated") {
    await sql`
      INSERT INTO subscriptions (user_id, plan_id, status)
      VALUES (${userId}, 'pro', 'active')
      ON CONFLICT (user_id)
      DO UPDATE SET plan_id = 'pro', status = 'active', updated_at = NOW()
    `;
  }

  return NextResponse.json({ received: true });
}
