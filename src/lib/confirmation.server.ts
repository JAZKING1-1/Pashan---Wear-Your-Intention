import { createHmac, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import { collections } from "@/data/products";
import { site } from "@/data/sankalp";

// One recipient per order. Never accept a recipient, amount or item label from a
// checkout callback or webhook. Read the server's original order from Razorpay.
export const singleMailbox = (v: unknown): v is string =>
  typeof v === "string" &&
  v.length <= 120 &&
  /^[a-z0-9_+.%'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(v);

type Payment = {
  id: string;
  order_id: string;
  amount: number;
  amount_refunded: number;
  created_at: number;
  currency: string;
  captured: boolean;
  status: string;
};
type Order = {
  id: string;
  receipt: string;
  status: string;
  currency: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  notes: Record<string, string>;
};
type Outcome = "accepted" | "disabled" | "skip" | "retry";
const catalog = new Map(
  collections.filter((p) => !p.isCustom).map((p) => [p.slug, p.stone]),
);
const orders = "https://api.razorpay.com/v1/";
const windowSeconds = 24 * 3600;
const now = () => Math.floor(Date.now() / 1000);

export function receiptProof(
  secret: string,
  receipt: string,
  amount: number,
  email: string,
  items: string,
) {
  return createHmac("sha256", secret)
    .update(
      JSON.stringify(["pashan-confirmation-v1", receipt, amount, email, items]),
    )
    .digest("hex");
}
function matches(value: unknown, expected: string) {
  return (
    typeof value === "string" &&
    /^[a-f0-9]{64}$/i.test(value) &&
    timingSafeEqual(Buffer.from(value, "hex"), Buffer.from(expected, "hex"))
  );
}

function configuration() {
  const {
    RESEND_API_KEY: token,
    PASHAN_ORDER_FROM: from,
    RAZORPAY_KEY_ID: id,
    RAZORPAY_KEY_SECRET: secret,
  } = process.env;
  if (
    !token ||
    !singleMailbox(from) ||
    !secret ||
    !id ||
    !/^rzp_(live|test)_/.test(id)
  )
    return;
  return {
    token,
    from,
    id,
    secret,
    auth: "Basic " + Buffer.from(id + ":" + secret).toString("base64"),
  };
}
function itemNames(items: string) {
  const lines: string[] = [];
  for (const entry of items.split(",")) {
    const m = /^([a-z-]+)x([1-9]|1[0-9]|20)$/.exec(entry);
    if (!m || !catalog.has(m[1])) return;
    lines.push(catalog.get(m[1]) + " bracelet kit × " + m[2]);
  }
  return lines;
}
export function confirmationBody(
  orderId: string,
  amount: number,
  lines: string[],
) {
  // Only known catalog names, bounded numeric quantities and a validated ID
  // are rendered. Shipping addresses and phone numbers stay out of emails.
  const total = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount / 100);
  const help = site + "/track-order";
  const subject = "Your Pashan order is confirmed · " + orderId;
  const text = [
    "PASHAN",
    "Thank you for your order.",
    "We’ve received your payment and will prepare your order for dispatch.",
    "Order reference " + orderId,
    ...lines,
    "Paid " + total + " via Razorpay",
    "Standard delivery in India is included.",
    "Keep your order reference for delivery updates. " + help,
    "We’ll never ask for your payment PIN or OTP.",
    "Wear your intention.",
  ].join("\n\n");
  const html =
    '<!doctype html><html lang="en"><body style="background:#f5eee4;color:#341d19;margin:0;padding:24px 12px;font:16px/1.6 Arial,sans-serif">' +
    '<div style="max-width:530px;margin:auto;background:#fffdf9;border-top:4px solid #915332;padding:28px"><div style="letter-spacing:5px;font:22px Georgia,serif">P A S H A N</div>' +
    '<h1 style="font:normal 34px/1.12 Georgia,serif">Thank you for your order.</h1><p>We’ve received your payment and will prepare your order for dispatch.</p>' +
    '<p style="font-size:14px;color:#674738">Order reference <b>' +
    orderId +
    '</b></p><div style="padding:18px;background:#f6efe6">' +
    lines.map((x) => "<div>" + x + "</div>").join("") +
    '<p style="margin-bottom:0"><b>Paid ' +
    total +
    "</b> via Razorpay</p><small>Standard delivery in India is included.</small></div>" +
    '<p>Keep your order reference for delivery updates.</p><a style="display:inline-block;color:white;background:#3b201c;text-decoration:none;padding:12px 20px" href="' +
    help +
    '">Get order help →</a>' +
    '<p style="font-size:13px;color:#64473a;margin-top:26px">We’ll never ask for your payment PIN or OTP.</p><i style="font:italic 20px Georgia,serif">Wear your intention.</i></div></body></html>';
  return { subject, text, html };
}

async function readGateway<T>(
  path: string,
  auth: string,
  signal: AbortSignal,
): Promise<T> {
  const r = await fetch(orders + path, {
    headers: { Authorization: auth },
    redirect: "error",
    signal,
  });
  if (!r.ok) throw new Error("Gateway unavailable");
  return (await r.json()) as T;
}

export async function sendConfirmation(
  orderId: string,
  paymentId: string,
  verified?: Payment,
): Promise<Outcome> {
  const config = configuration();
  if (!config) return "disabled";
  if (
    !/^order_[a-z0-9]+$/i.test(orderId) ||
    !/^pay_[a-z0-9]+$/i.test(paymentId)
  )
    return "skip";
  try {
    const signal = AbortSignal.timeout(3800);
    const [order, payment] = await Promise.all([
      readGateway<Order>("orders/" + orderId, config.auth, signal),
      verified ??
        readGateway<Payment>("payments/" + paymentId, config.auth, signal),
    ]);
    const n = order.notes;
    if (
      order.id !== orderId ||
      payment.id !== paymentId ||
      payment.order_id !== orderId ||
      n?.brand !== "PASHAN" ||
      n.source !== "website_checkout" ||
      !order.receipt?.startsWith("pashan_") ||
      !singleMailbox(n.customer_email) ||
      typeof n.items !== "string" ||
      !Number.isSafeInteger(order.amount) ||
      order.amount < 100 ||
      payment.amount !== order.amount ||
      order.currency !== "INR" ||
      payment.currency !== "INR" ||
      payment.amount_refunded !== 0 ||
      !matches(
        n.email_proof,
        receiptProof(
          config.secret,
          order.receipt,
          order.amount,
          n.customer_email,
          n.items,
        ),
      )
    )
      return "skip";
    if (
      config.id.startsWith("rzp_test_") &&
      n.customer_email !== process.env.PASHAN_TEST_RECIPIENT
    )
      return "skip";
    // Retries with identical keys are deduplicated by Resend for 24 hours.
    // Close the replay window using the gateway timestamp, independent of arrival time.
    if (
      !Number.isSafeInteger(payment.created_at) ||
      payment.created_at > now() + 60 ||
      now() - payment.created_at >= windowSeconds - 120
    )
      return "skip";
    if (
      payment.status !== "captured" ||
      payment.captured !== true ||
      order.status !== "paid" ||
      order.amount_due !== 0 ||
      order.amount_paid !== payment.amount
    )
      return "retry";
    const items = itemNames(n.items);
    if (!items?.length) return "skip";
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + config.token,
        "Idempotency-Key": "pashan-order/" + orderId,
      },
      body: JSON.stringify({
        from: "Pashan <" + config.from + ">",
        to: [n.customer_email],
        ...confirmationBody(order.id, order.amount, items),
      }),
    });
    if (response.ok && (await response.json()).id) return "accepted";
  } catch {
    /* Status below is enough for retries, never log buyer data or provider responses. */
  }
  console.warn("Pashan confirmation delivery pending");
  return "retry";
}

// This endpoint is independent of the shopper's browser and handles a closed
// tab or delayed capture. It can send an email, never charge or dispatch.
export async function paymentWebhook(req: Request) {
  const reply = (status: number) =>
    new Response(null, { status, headers: { "Cache-Control": "no-store" } });
  if (req.method !== "POST") return reply(405);
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !configuration()) return reply(503);
  const signature = req.headers.get("x-razorpay-signature");
  if (!signature || !req.body) return reply(400);
  const reader = req.body.getReader(),
    mac = createHmac("sha256", secret);
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > 65536) {
      await reader.cancel();
      return reply(413);
    }
    mac.update(value);
    chunks.push(value);
  }
  if (!matches(signature, mac.digest("hex"))) return reply(401);
  let event;
  try {
    event = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return reply(400);
  }
  if (event?.event !== "payment.captured") return reply(204);
  const p = event.payload?.payment?.entity;
  if (!p?.order_id || !p.id || p.captured !== true || p.status !== "captured")
    return reply(204);
  const status = await sendConfirmation(p.order_id, p.id);
  return reply(status === "retry" || status === "disabled" ? 503 : 204);
}
