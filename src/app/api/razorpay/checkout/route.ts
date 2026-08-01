import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getRazorpay, NEXT_PUBLIC_RAZORPAY_KEY_ID } from "@/lib/razorpay";
import { captureException } from "@/lib/sentry";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const PLAN_AMOUNTS: Record<string, { amount: number; planId?: string }> = {
  starter: { amount: 249900 },
  pro: { amount: 419900, planId: process.env.RAZORPAY_PLAN_BRIEFFORGE_PRO },
};

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { planId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const planId = body.planId;
  if (!planId || !PLAN_AMOUNTS[planId]) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  try {
    const rp = getRazorpay();
    const plan = PLAN_AMOUNTS[planId];

    if (plan.planId) {
      // Pro plan — subscription
      const subscription = await rp.subscriptions.create({
        plan_id: plan.planId,
        customer_notify: 1,
        quantity: 1,
        total_count: 12,
        notes: { userId: session.user.id },
      });
      return NextResponse.json({
        method: "razorpay",
        subscriptionId: subscription.id,
        key: NEXT_PUBLIC_RAZORPAY_KEY_ID,
      });
    }

    // Starter plan — one-time order
    const order = await rp.orders.create({
      amount: plan.amount,
      currency: "INR",
      receipt: `starter_${session.user.id}_${Date.now()}`,
      notes: { userId: session.user.id },
    });
    return NextResponse.json({
      method: "razorpay",
      orderId: order.id,
      key: NEXT_PUBLIC_RAZORPAY_KEY_ID,
      amount: plan.amount,
      currency: "INR",
    });
  } catch (err) {
    captureException(err, {
      endpoint: "razorpay-checkout",
      userId: session.user.id,
      planId,
    });
    return NextResponse.json({ error: "Checkout failed" }, { status: 500 });
  }
}
