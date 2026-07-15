import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { confirmAppointmentPayment } from "@/lib/payments";

export async function POST(request: Request) {
  if (!isStripeConfigured || !stripe) {
    return NextResponse.json({ error: "stripe_not_configured" }, { status: 503 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = webhookSecret && signature
      ? stripe.webhooks.constructEvent(body, signature, webhookSecret)
      : (JSON.parse(body) as Stripe.Event);
  } catch (err) {
    console.error("Stripe webhook signature verification failed", err);
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const appointmentId = session.metadata?.appointmentId;

    if (appointmentId) {
      try {
        await confirmAppointmentPayment(appointmentId, {
          stripeSessionId: session.id,
          stripePaymentIntentId:
            typeof session.payment_intent === "string" ? session.payment_intent : undefined,
        });
      } catch (err) {
        console.error("Failed to confirm appointment payment from webhook", err);
        return NextResponse.json({ error: "confirmation_failed" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
