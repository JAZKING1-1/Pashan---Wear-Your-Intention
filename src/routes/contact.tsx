import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { pageHead } from "@/lib/discovery";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "/contact",
      "Contact Pashan | Sizing, Orders & Delivery",
      "Contact the Pashan team for bracelet sizes, gifting, custom designs, dispatch updates and returns.",
    ),
  component: Contact,
});
function Contact() {
  return (
    <SiteLayout>
      <div className="ps-store">
        <section className="ps-article">
          <span className="ps-cap">Customer care</span>
          <h1>Talk to Pashan</h1>
          <p>
            For help with fit, tell us which bracelet you like and the
            circumference of your wrist. For a delivery, exchange or return
            enquiry, include your order reference. Never send card details,
            payment PINs or one-time passwords.
          </p>
          <p>
            <a href="mailto:atelier@pashan.house">atelier@pashan.house</a>
          </p>
          <a
            className="ps-btn"
            href="https://wa.me/447767956428?text=Namaste%20Pashan%2C%20I%20have%20a%20question%20about%20a%20bracelet."
          >
            Open WhatsApp ↗
          </a>
          <h2>Already ordered?</h2>
          <p>
            Pashan arranges dispatch with its own shipping partner.{" "}
            <Link to="/track-order">Request an order update.</Link>
          </p>
        </section>
      </div>
    </SiteLayout>
  );
}
