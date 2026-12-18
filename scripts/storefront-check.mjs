// Run with Node 24. Uses only synthetic records and a mock Razorpay gateway.
import { registerHooks } from "node:module";
import { createHmac } from "node:crypto";
import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
registerHooks({
  resolve(id, context, next) {
    if (id.startsWith("@/"))
      return {
        url: new URL("../src/" + id.slice(2) + ".ts", import.meta.url).href,
        shortCircuit: true,
      };
    if (
      id.startsWith("./") &&
      !id.endsWith(".ts") &&
      context.parentURL?.endsWith(".ts")
    )
      return {
        url: new URL(id + ".ts", context.parentURL).href,
        shortCircuit: true,
      };
    return next(id, context);
  },
});
const {
  createTrustedRazorpayOrder: create,
  verifyTrustedRazorpayPayment: verify,
} = await import("../src/lib/razorpay.server.ts");
const { pieces, mulankNotes, mulank, site } =
  await import("../src/data/sankalp.ts");
const { rashiCatalogue } = await import("../src/data/rashi-catalogue.ts");
assert.equal(pieces.length, 7);
assert.equal(mulankNotes.length, 9);
assert.equal(rashiCatalogue.length, 12);
for (const value of [-1, 0, 32, NaN, 1.3, "8", null])
  assert.equal(mulank(value), null);
for (let day = 1; day <= 31; day++) {
  let n = day;
  while (n > 9) n = Math.floor(n / 10) + (n % 10);
  assert.equal(mulank(day)[0], n);
  assert(pieces.some((p) => p.slug === mulank(day)[2]));
}
for (const sign of rashiCatalogue)
  assert(pieces.some((p) => p.slug === sign.suggestedStone));
console.log(
  "PASS · 7 bracelets, 12 Rashi suggestions, 31 days and 9 Mulank results",
);
const network = globalThis.fetch;
process.env.RAZORPAY_KEY_ID = "rzp_test_local_mock";
process.env.RAZORPAY_KEY_SECRET = "local-only-" + Date.now();
delete process.env.RESEND_API_KEY;
delete process.env.PASHAN_ORDER_FROM;
delete process.env.RAZORPAY_WEBHOOK_SECRET;
delete process.env.PASHAN_TEST_RECIPIENT;
const customer = {
  name: "Test Buyer",
  email: "test@example.com",
  contact: "+91 90000 00000",
  address: "Example building, test street",
  city: "Haridwar",
  state: "Uttarakhand",
  postal: "249401",
};
const lines = [{ slug: "tiger-eye", qty: 2 }];
let posted,
  fetched = 0;
const payment = {
  id: "pay_test",
  order_id: "order_test",
  status: "captured",
  captured: true,
  amount: 161800,
  amount_refunded: 0,
  currency: "INR",
};
globalThis.fetch = async (url, opts) => {
  fetched++;
  if (url === "https://api.razorpay.com/v1/orders") {
    posted = JSON.parse(opts.body);
    return Response.json({
      id: "order_test",
      amount: posted.amount,
      currency: posted.currency,
    });
  }
  assert.equal(url, "https://api.razorpay.com/v1/payments/pay_test");
  return Response.json(payment);
};
for (const input of [
  { lines },
  { lines, customer: { ...customer, address: "" } },
  { lines, customer: { ...customer, postal: "123" } },
  { lines, customer: { ...customer, contact: "unknown" } },
  {
    lines,
    customer: { ...customer, email: "first@example.com,second@example.com" },
  },
  { lines: [{ slug: "unknown", qty: 1 }], customer },
  { lines: [{ slug: "make-your-own", qty: 1 }], customer },
  {
    lines: [
      { slug: "pyrite", qty: 19 },
      { slug: "pyrite", qty: 2 },
    ],
    customer,
  },
  { lines, customer, offerCode: "bad" },
])
  await assert.rejects(create(input));
assert.equal(fetched, 0);
const order = await create({ lines, customer, offerCode: "PASHAN10" });
assert.equal(order.amount, 161800);
assert.equal(posted.notes.phone, "+919000000000");
assert.equal(posted.notes.pin, customer.postal);
assert.equal(posted.notes.address, customer.address);
assert.equal(posted.notes.items, "tiger-eyex2");
assert(
  Object.keys(posted.notes).length <= 15 &&
    Object.values(posted.notes).every((v) => v.length <= 256),
);
assert(!JSON.stringify(order).includes(customer.address));
const input = {
  orderId: order.orderId,
  orderToken: order.orderToken,
  razorpay_order_id: order.orderId,
  razorpay_payment_id: payment.id,
  razorpay_signature: createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update("order_test|pay_test")
    .digest("hex"),
};
assert.equal((await verify(input)).verified, true);
await assert.rejects(verify({ ...input, orderToken: "0".repeat(64) }));
await assert.rejects(verify({ ...input, razorpay_signature: "0".repeat(64) }));
for (const [field, value] of Object.entries({
  status: "authorized",
  captured: false,
  amount_refunded: 10,
  order_id: "order_other",
  amount: 100,
  currency: "USD",
})) {
  const prev = payment[field];
  payment[field] = value;
  await assert.rejects(verify(input));
  payment[field] = prev;
}
console.log(
  "PASS · order validation, address handoff, discount, signature, captured payment and mismatch cases with mock data",
);
const { paymentWebhook, confirmationBody } =
  await import("../src/lib/confirmation.server.ts");
const webhookUrl = "http://localhost/api/razorpay/webhook";
const signed = (event, secret = process.env.RAZORPAY_WEBHOOK_SECRET) => {
  const body = JSON.stringify(event);
  const sig = createHmac("sha256", secret).update(body).digest("hex");
  return new Request(webhookUrl, {
    method: "POST",
    headers: { "X-Razorpay-Signature": sig },
    body,
  });
};
assert.equal(
  (await paymentWebhook(new Request(webhookUrl, { method: "POST" }))).status,
  503,
);
assert.equal((await verify(input)).emailAccepted, false);
process.env.RESEND_API_KEY = "local-test-only";
process.env.PASHAN_ORDER_FROM = "orders@example.com";
process.env.RAZORPAY_WEBHOOK_SECRET = "local-test-webhook-key";
const paid = {
  ...posted,
  id: order.orderId,
  status: "paid",
  amount_due: 0,
  amount_paid: posted.amount,
};
payment.created_at = Math.floor(Date.now() / 1000);
const event = {
  event: "payment.captured",
  payload: { payment: { entity: payment } },
};
const keys = new Set();
let attempts = 0,
  providerOffline = false;
globalThis.fetch = async (url, options) => {
  if (url === "https://api.razorpay.com/v1/payments/pay_test")
    return Response.json(payment);
  if (url === "https://api.razorpay.com/v1/orders/order_test")
    return Response.json(paid);
  assert.equal(url, "https://api.resend.com/emails");
  attempts++;
  if (providerOffline) return new Response(null, { status: 503 });
  const message = JSON.parse(options.body);
  assert.deepEqual(message.to, [customer.email]);
  assert.equal(message.from, "Pashan <orders@example.com>");
  assert.match(message.text, /Tiger Eye bracelet kit × 2/);
  assert.match(message.html, /1,618.00/);
  assert(
    !options.body.includes(customer.address) &&
      !options.body.includes(customer.contact),
  );
  assert.equal(options.headers["Idempotency-Key"], "pashan-order/order_test");
  keys.add(options.headers["Idempotency-Key"]);
  return Response.json({ id: "fake_resend_result" });
};
assert.equal((await verify(input)).emailAccepted, false);
process.env.PASHAN_TEST_RECIPIENT = customer.email;
assert.equal((await paymentWebhook(signed(event, "invalid"))).status, 401);
assert.equal(
  (await paymentWebhook(signed({ ...event, event: "payment.failed" }))).status,
  204,
);
assert.equal(
  (await paymentWebhook(signed({ ...event, padding: "a".repeat(65537) })))
    .status,
  413,
);
assert.equal((await paymentWebhook(new Request(webhookUrl))).status, 405);
paid.notes.customer_email = "someone@example.com";
process.env.PASHAN_TEST_RECIPIENT = paid.notes.customer_email;
assert.equal((await verify(input)).emailAccepted, false);
paid.notes.customer_email = customer.email;
process.env.PASHAN_TEST_RECIPIENT = customer.email;
for (const [obj, field, value] of [
  [payment, "amount_refunded", 100],
  [payment, "created_at", payment.created_at - 86400],
  [paid, "amount", 100],
  [paid.notes, "source", "other"],
  [paid.notes, "items", "pyritex9"],
]) {
  const prev = obj[field];
  obj[field] = value;
  assert.equal((await paymentWebhook(signed(event))).status, 204);
  obj[field] = prev;
}
assert.equal(attempts, 0);
assert.equal((await paymentWebhook(signed(event))).status, 204);
assert.equal((await verify(input)).emailAccepted, true);
assert.equal(attempts, 2);
assert.equal(keys.size, 1);
providerOffline = true;
const outcome = await verify(input);
assert(outcome.verified && !outcome.emailAccepted);
assert.equal((await paymentWebhook(signed(event))).status, 503);
assert.match(
  confirmationBody("order_example", 89900, ["Tiger Eye bracelet kit × 1"]).text,
  /899.00/,
);
console.log(
  "PASS · email guard, signed callback, webhook without a browser, replay, duplicate key, tampering, refund and provider outage",
);
globalThis.fetch = network;
const base = process.argv[2];
if (base) {
  const url = new URL(base);
  assert(["localhost", "127.0.0.1"].includes(url.hostname));
  const urls = [
    ...readFileSync("public/sitemap.xml", "utf8").matchAll(
      /<loc>([^<]+)<\/loc>/g,
    ),
  ].map((m) => m[1]);
  const paths = urls.map((absolute) => absolute.slice(site.length));
  const images = new Set();
  for (const path of paths) {
    const response = await fetch(new URL(path, url));
    assert.equal(response.status, 200, path);
    const html = await response.text();
    assert(
      html.includes('rel="canonical" href="' + site + path + '"'),
      path + " canonical",
    );
    assert.equal(html.match(/rel="canonical"/g)?.length, 1, path);
    assert(!html.includes("noindex"), path);
    assert(html.includes("<h1"), path + " first heading");
    assert(!html.includes("amazon.in"), path);
    const ld = [
      ...html.matchAll(
        /<script[^>]+application\/ld\+json[^>]*>(.*?)<\/script>/g,
      ),
    ].map((m) => JSON.parse(m[1]));
    const p = pieces.find((p) => path === "/products/" + p.slug);
    if (p) {
      const product = ld.find((v) => v["@type"] === "Product");
      assert.equal(product.offers.price, p.price);
      assert.equal(product.offers.priceCurrency, "INR");
      assert(html.includes("Har Ki Pauri"));
      assert(ld.some((v) => v["@type"] === "BreadcrumbList"));
      assert(html.includes(p.stone + " Bracelet"));
    }
    for (const m of html.matchAll(/<img[^>]*? src="(\/[^"]+)"/g))
      images.add(m[1]);
  }
  for (const path of ["/cart", "/checkout", "/track-order", "/search"]) {
    const html = await (await fetch(new URL(path, url))).text();
    assert(html.includes("noindex,follow"), path);
  }
  for (const image of images)
    assert.equal(
      (await fetch(new URL(image, url), { method: "HEAD" })).status,
      200,
      image,
    );
  const legacy = await fetch(new URL("/angel-number", url), {
    redirect: "manual",
  });
  assert.equal(legacy.status, 301);
  assert.equal(legacy.headers.get("location"), "/rashi");
  const redir = await fetch(new URL("/collections/tiger-eye", url), {
    redirect: "manual",
  });
  assert.equal(redir.status, 301);
  assert.equal(redir.headers.get("location"), "/products/tiger-eye");
  for (const path of ["/robots.txt", "/sitemap.xml", "/favicon.svg"])
    assert.equal((await fetch(new URL(path, url))).status, 200);
  console.log(
    "PASS · " +
      paths.length +
      " sitemap pages, " +
      images.size +
      " image URLs, search metadata, private pages and legacy redirect",
  );
}
