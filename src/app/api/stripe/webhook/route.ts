import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { neon } from "@neondatabase/serverless";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const session = event.data.object as any;
  const sql = neon(process.env.DATABASE_URL!);

  switch (event.type) {
    case "checkout.session.completed": {
      const userId = session.metadata?.user_id;
      const planId = session.metadata?.plan_id;
      const stripeSubscriptionId = session.subscription;

      if (userId && planId) {
        await sql`
          INSERT INTO subscriptions (user_id, plan_id, stripe_subscription_id, status)
          VALUES (${userId}, ${planId}, ${stripeSubscriptionId}, 'active')
          ON CONFLICT (user_id)
          DO UPDATE SET plan_id = ${planId}, stripe_subscription_id = ${stripeSubscriptionId}, status = 'active', updated_at = NOW()
        `;
      }
      break;
    }

    case "customer.subscription.deleted": {
      const stripeSubId = session.id;
      if (stripeSubId) {
        await sql`
          UPDATE subscriptions SET status = 'canceled', updated_at = NOW()
          WHERE stripe_subscription_id = ${stripeSubId}
        `;
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
