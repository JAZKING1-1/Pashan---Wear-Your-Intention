import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { useState } from "react";
export const Route = createFileRoute("/track-order")({
  head: () => ({ meta: [{ title: "Order and Dispatch Help | Pashan" }] }),
  component: Track,
});
function Track() {
  const [id, setId] = useState("");
  return (
    <SiteLayout>
      <div className="ps-store">
        <section className="ps-article ps-numbers" style={{ display: "block" }}>
          <span className="ps-cap">Delivery help</span>
          <h1>Where’s my order?</h1>
          <p>
            Enter the reference from your Razorpay confirmation. This opens a
            draft message in WhatsApp. Send it to have our team check with the
            courier.
          </p>
          <form action="https://wa.me/447767956428" method="get">
            <label htmlFor="ref">Order or payment reference</label>
            <input
              required
              maxLength={64}
              id="ref"
              value={id}
              onChange={(e) => setId(e.target.value)}
              pattern="[A-Za-z0-9_\-]+"
              placeholder="order_… or pay_…"
            />
            <input
              type="hidden"
              name="text"
              value={
                "Hello Pashan, please check the dispatch status of " +
                id.trim() +
                "."
              }
            />
            <button className="ps-btn">Open WhatsApp →</button>
          </form>
          <p>
            Prefer email? <Link to="/contact">Contact Pashan</Link>.
          </p>
        </section>
      </div>
    </SiteLayout>
  );
}
