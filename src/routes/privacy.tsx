import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { pageHead } from "@/lib/discovery";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead(
      "/privacy",
      "Privacy, Payments & Order Help | Pashan",
      "How Pashan uses your details at checkout, how to get help with a delivery and how to ask about your information.",
    ),
  component: Privacy,
});

function Privacy() {
  return (
    <SiteLayout>
      <div className="ps-store">
        <article className="ps-article">
          <span className="ps-cap">Customer care · 18 December 2026</span>
          <h1>Privacy &amp; orders</h1>
          <p>
            When you buy from Pashan, we use the details you give us to take
            payment, prepare your kit, arrange delivery and help with your
            order. You can shop without creating an account.
          </p>
          <h2>While you browse</h2>
          <p>
            Your bag and applied offer are saved in this browser. A language
            cookie remembers your choice for up to a year. Clear site data in
            your browser to remove these preferences and any feedback stored on
            your device. The bracelet guide works out your birth number in your
            browser. It only uses the day of the month. A link to a Rashi design
            may include the selected sign. Saved cards show the sign or number
            you choose.
          </p>
          <p>
            Render hosts this site and Google Fonts serves typefaces. These
            services can receive ordinary connection details like your IP
            address and browser type. If you open WhatsApp or share a card, the
            service you choose handles what you send.
          </p>
          <h2>At checkout</h2>
          <p>
            We save your name, mobile number, email, delivery address, items and
            offer details with your Razorpay order. Razorpay handles the
            payment. This shop receives a payment reference and status and does
            not ask you to type card numbers or payment PINs into a Pashan form.
          </p>
          <p>
            We may use Resend to send a paid order confirmation to the email you
            provide. The message includes your order reference, items and total.
            It leaves out your full delivery address and phone number. An order
            does not sign you up for marketing.
          </p>
          <h2>Delivery and returns</h2>
          <p>
            Standard delivery within India is included in the checkout total. We
            give our shipping partner the recipient and delivery details needed
            for dispatch. Payment confirmation means we have received your
            payment. Dispatch is a separate step.
          </p>
          <p>
            For delivery estimates, changes, cancellations, returns, exchanges
            or refunds, <Link to="/contact">contact our team</Link>. Include
            your order reference if you have one. Please check return
            instructions and any applicable shipping cost with us before posting
            an item. Your statutory consumer rights still apply.
          </p>
          <h2>Your choices</h2>
          <p>
            We use order records for fulfilment, customer support, accounting
            and resolving payment issues. We may need to retain some records for
            tax or legal obligations. To request access, a correction or
            deletion, or to raise a concern, email{" "}
            <a href="mailto:atelier@pashan.house">atelier@pashan.house</a>. We
            may need to verify the request. Never send a PIN, password, OTP or
            full card number.
          </p>
          <Link className="ps-btn" to="/track-order">
            Get order help →
          </Link>
        </article>
      </div>
    </SiteLayout>
  );
}
