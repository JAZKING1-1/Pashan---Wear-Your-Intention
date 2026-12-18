import { Buffer } from "node:buffer";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

import { collections } from "@/data/products";
import { calculateOfferDiscount, normalizeOfferCode } from "@/lib/offers";
import {
  singleMailbox,
  receiptProof,
  sendConfirmation,
} from "./confirmation.server";

const CURRENCY = "INR";
const RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders";
const MINIMUM_INR_SUBUNITS = 100;
const MAX_QTY_PER_LINE = 20;

export interface CheckoutLineInput {
  slug: string;
  qty: number;
}

export interface CheckoutCustomerInput {
  name?: string;
  email?: string;
  contact?: string;
  address?: string;
  city?: string;
  state?: string;
  postal?: string;
}

export interface CreateRazorpayOrderInput {
  lines: CheckoutLineInput[];
  customer?: CheckoutCustomerInput;
  offerCode?: string;
}

export interface VerifyRazorpayPaymentInput {
  orderId: string;
  orderToken: string;
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
}

interface TrustedCheckoutItem {
  slug: string;
  name: string;
  stone: string;
  qty: number;
  unitAmount: number;
  lineAmount: number;
}

const productBySlug = new Map(
  collections.map((product) => [product.slug, product]),
);

function getRazorpayKeys() {
  /**
   * Render environment variables:
   * - RAZORPAY_KEY_ID: use rzp_test_xxxxx while testing, then rzp_live_xxxxx for production.
   * - RAZORPAY_KEY_SECRET: private secret from the same Razorpay mode.
   *
   * Never commit real keys and never expose RAZORPAY_KEY_SECRET to client code.
   * Do not prefix these with VITE_; VITE_ variables are browser-visible.
   */
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay keys are missing. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your server environment.",
    );
  }

  return { keyId, keySecret };
}

function normalizeCheckoutLines(lines: CheckoutLineInput[]) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const merged = new Map<string, number>();

  for (const line of lines) {
    if (!line || typeof line.slug !== "string") {
      throw new Error("Invalid cart item.");
    }

    const qty = Number(line.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_LINE) {
      throw new Error("Invalid item quantity.");
    }

    const combined = (merged.get(line.slug) ?? 0) + qty;
    if (combined > MAX_QTY_PER_LINE)
      throw new Error("For more than 20 of one bracelet, contact Pashan.");
    merged.set(line.slug, combined);
  }

  return [...merged.entries()].map(([slug, qty]) => ({ slug, qty }));
}

function buildTrustedCheckout(lines: CheckoutLineInput[], offerCode?: string) {
  const items: TrustedCheckoutItem[] = normalizeCheckoutLines(lines).map(
    ({ slug, qty }) => {
      const product = productBySlug.get(slug);

      if (!product || product.isCustom) {
        throw new Error(
          "One of the items in your cart is no longer available.",
        );
      }

      const unitAmount = product.price;
      return {
        slug: product.slug,
        name: product.title,
        stone: product.stone,
        qty,
        unitAmount,
        lineAmount: unitAmount * qty,
      };
    },
  );

  const subtotalInRupees = items.reduce(
    (total, item) => total + item.lineAmount,
    0,
  );
  const normalizedOffer = normalizeOfferCode(offerCode);
  if (offerCode && !normalizedOffer) {
    throw new Error("The offer code is not valid.");
  }
  const discountInRupees = calculateOfferDiscount(
    subtotalInRupees,
    normalizedOffer,
  );
  const totalInRupees = Math.max(0, subtotalInRupees - discountInRupees);
  const amount = totalInRupees * 100;

  if (!Number.isInteger(amount) || amount < MINIMUM_INR_SUBUNITS) {
    throw new Error("The order amount is invalid.");
  }

  return {
    amount,
    currency: CURRENCY,
    items,
    subtotalInRupees,
    discountInRupees,
    offerCode: normalizedOffer,
    totalInRupees,
    count: items.reduce((total, item) => total + item.qty, 0),
  };
}

function createBasicAuthHeader(keyId: string, keySecret: string) {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`, "utf8").toString("base64")}`;
}

function createReceiptId() {
  return `pashan_${Date.now().toString(36)}_${randomUUID().slice(0, 8)}`;
}

function safeCustomer(customer?: CheckoutCustomerInput) {
  const field = (value: unknown, max: number) => {
    if (
      typeof value !== "string" ||
      !value.trim() ||
      value.trim().length > max ||
      Array.from(value).some((character) => character.charCodeAt(0) < 32)
    )
      throw new Error("Please check the shipping and contact fields.");
    return value.trim();
  };
  const contact = field(customer?.contact, 24)
    .replace(/[\s()-]/g, "")
    .replace(/^(?:\+91|91(?=\d{10}$)|0)/, "");
  const postal = field(customer?.postal, 6);
  const email = field(customer?.email, 120);
  const address = field(customer?.address, 240);
  if (
    !/^[6-9]\d{9}$/.test(contact) ||
    !singleMailbox(email) ||
    !/^[1-9]\d{5}$/.test(postal) ||
    address.length < 5
  )
    throw new Error(
      "Enter a valid Indian mobile number, email, full street address and six-digit PIN.",
    );
  return {
    name: field(customer?.name, 100),
    email,
    contact: "+91" + contact,
    address,
    city: field(customer?.city, 80),
    state: field(customer?.state, 80),
    postal,
  };
}
// Stateless binding to the order and amount created by this server. No customer details in the token.
function signOrder(id: string, amount: number, secret: string) {
  return createHmac("sha256", secret)
    .update("pashan|" + id + "|INR|" + amount)
    .digest("hex");
}
export async function createTrustedRazorpayOrder(
  input: CreateRazorpayOrderInput,
) {
  const { keyId, keySecret } = getRazorpayKeys();
  const checkout = buildTrustedCheckout(input.lines, input.offerCode);
  const customer = safeCustomer(input.customer);
  const receipt = createReceiptId();
  const items = checkout.items
    .map((item) => item.slug + "x" + item.qty)
    .join(",");

  const response = await fetch(RAZORPAY_ORDERS_URL, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: {
      Authorization: createBasicAuthHeader(keyId, keySecret),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: checkout.amount,
      currency: checkout.currency,
      receipt,
      notes: {
        brand: "PASHAN",
        source: "website_checkout",
        customer_email: customer.email,
        ship_to: customer.name,
        phone: customer.contact,
        address: customer.address,
        city: customer.city,
        state: customer.state,
        pin: customer.postal,
        country: "India",
        offer_code: checkout.offerCode ?? "none",
        items,
        email_proof: receiptProof(
          keySecret,
          receipt,
          checkout.amount,
          customer.email,
          items,
        ),
      },
    }),
  });

  if (!response.ok) {
    throw new Error(
      "Razorpay could not create the payment order. Please try again.",
    );
  }

  const order = (await response.json()) as RazorpayOrderResponse;

  if (
    !order.id ||
    order.amount !== checkout.amount ||
    order.currency !== checkout.currency
  ) {
    throw new Error("Razorpay returned an unexpected order response.");
  }

  return {
    keyId,
    orderId: order.id,
    orderToken: signOrder(order.id, checkout.amount, keySecret),
    amount: checkout.amount,
    currency: checkout.currency,
    display: {
      count: checkout.count,
      subtotalInRupees: checkout.subtotalInRupees,
      discountInRupees: checkout.discountInRupees,
      offerCode: checkout.offerCode,
      totalInRupees: checkout.totalInRupees,
      items: checkout.items,
    },
  };
}

export async function verifyTrustedRazorpayPayment(
  input: VerifyRazorpayPaymentInput,
) {
  const { keyId, keySecret } = getRazorpayKeys();

  if (input.orderId !== input.razorpay_order_id) {
    throw new Error(
      "The Razorpay order id did not match this checkout session.",
    );
  }

  if (
    !/^order_[A-Za-z0-9]+$/.test(input.orderId) ||
    !/^pay_[A-Za-z0-9]+$/.test(input.razorpay_payment_id) ||
    !/^[a-f0-9]{64}$/i.test(input.razorpay_signature)
  ) {
    throw new Error("Razorpay returned an invalid payment response.");
  }

  const generatedSignature = createHmac("sha256", keySecret)
    .update(`${input.orderId}|${input.razorpay_payment_id}`)
    .digest("hex");

  const generated = Buffer.from(generatedSignature, "hex");
  const received = Buffer.from(input.razorpay_signature, "hex");
  const verified =
    generated.length === received.length &&
    timingSafeEqual(generated, received);

  if (!verified) {
    throw new Error(
      "Payment verification failed. The order has not been confirmed.",
    );
  }

  const response = await fetch(
    "https://api.razorpay.com/v1/payments/" + input.razorpay_payment_id,
    {
      headers: { Authorization: createBasicAuthHeader(keyId, keySecret) },
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!response.ok)
    throw new Error(
      "Could not confirm payment. Please check with Pashan before trying again.",
    );
  const payment = await response.json();
  const expectedToken = signOrder(input.orderId, payment.amount, keySecret);
  if (
    payment.id !== input.razorpay_payment_id ||
    payment.order_id !== input.orderId ||
    payment.currency !== CURRENCY ||
    !Number.isSafeInteger(payment.amount) ||
    payment.amount < 100 ||
    payment.status !== "captured" ||
    payment.captured !== true ||
    payment.amount_refunded > 0 ||
    !/^[0-9a-f]{64}$/.test(input.orderToken) ||
    !timingSafeEqual(
      Buffer.from(input.orderToken, "hex"),
      Buffer.from(expectedToken, "hex"),
    )
  )
    throw new Error(
      "This payment is still unconfirmed. Please contact Pashan before paying again.",
    );
  // An email failure must never make a paid buyer retry the payment.
  const confirmation = await sendConfirmation(
    input.orderId,
    payment.id,
    payment,
  ).catch(() => "retry");
  return {
    verified: true,
    emailAccepted: confirmation === "accepted",
    paymentId: input.razorpay_payment_id,
    orderId: input.orderId,
  };
}
