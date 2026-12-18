import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowLeft } from "lucide-react";
import {
  findRashi,
  rashiCatalogue,
  RASHI_OFFER,
  rashiEnquiry,
  type RashiProduct,
} from "@/data/rashi-catalogue";
import "@/styles-rashi.css";
import { StoneGuide } from "@/components/StoneGuide";
import { ritualKit } from "@/data/ritual-kit";

export function RashiImage({
  product,
  large = false,
  eager = false,
}: {
  product: RashiProduct;
  large?: boolean;
  eager?: boolean;
}) {
  return (
    <img
      src={large ? product.imageLarge : product.image}
      srcSet={product.image + " 480w, " + product.imageLarge + " 960w"}
      sizes={
        large
          ? "(max-width: 700px) 90vw, 520px"
          : "(max-width: 540px) 45vw, (max-width: 1000px) 30vw, 280px"
      }
      width={480}
      height={product.landscape ? 270 : product.slug === "gemini" ? 856 : 853}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      alt={
        product.name +
        " Rakhi: beaded woven cord with a black zodiac plaque, photographed on ivory cloth"
      }
    />
  );
}
export function RashiCard({ product }: { product: RashiProduct }) {
  return (
    <article className="rashi-product-card">
      <Link
        to="/rakhi/rashi/$slug"
        params={{ slug: product.slug }}
        className="rashi-card-link"
      >
        <div className="rashi-card-photo">
          <RashiImage product={product} />
          <span aria-hidden="true">{product.symbol}</span>
        </div>
        <div className="rashi-card-copy">
          <p className="rashi-small">
            <span lang="hi">{product.hindi}</span> · Rashi Rakhi
          </p>
          <h3>{product.name}</h3>
          <p className="rashi-card-intention">{product.intention}</p>
          <p className="rashi-card-price">
            <strong>₹{product.price}</strong>
          </p>
          <span className="rashi-card-action">
            View this piece <ArrowRight size={17} aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
export function RashiExperience({
  sign,
  onSignChange,
}: {
  sign?: string;
  onSignChange: (slug?: string) => void;
}) {
  return (
    <div className="ps-store">
      <StoneGuide page sign={sign} onSignChange={onSignChange} />
      <section className="rashi-experience sg-collection" id="rashi-collection">
        <div className="rashi-container">
          <span className="ps-cap">
            Woven zodiac cords · ₹{RASHI_OFFER.price} each
          </span>
          <h2>
            All twelve <em>Rashi Rakhis</em>
          </h2>
          <p>
            Choose a zodiac plaque for someone you love. We confirm the cord
            fit, materials, availability and delivery by enquiry before you pay.
          </p>
          <div className="rashi-product-grid">
            {rashiCatalogue.map((product) => (
              <RashiCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
export function RashiProductDetail({ product }: { product: RashiProduct }) {
  const [zoom, setZoom] = useState(false);
  return (
    <div className="rashi-experience">
      <div className="rashi-container">
        <nav aria-label="Breadcrumb" className="rashi-breadcrumb">
          <Link to="/rashi" hash="rashi-collection">
            <ArrowLeft size={16} aria-hidden="true" />
            All Rashi pieces
          </Link>
          <span>/ {product.name}</span>
        </nav>
        <section className="rashi-detail">
          <div>
            <div className={"rashi-detail-photo" + (zoom ? " is-zoomed" : "")}>
              <RashiImage product={product} large eager />
            </div>
            <button
              className="rashi-photo-toggle"
              type="button"
              aria-pressed={zoom}
              onClick={() => setZoom(!zoom)}
            >
              {zoom ? "Show full photograph" : "Enlarge photograph"}
            </button>
          </div>
          <div className="rashi-detail-copy">
            <p className="rashi-eyebrow">
              <span lang="hi">{product.hindi}</span> · PASHAN Rashi Collection
            </p>
            <h1>{product.title}</h1>
            <p className="rashi-detail-intention">{product.intention}</p>
            <p className="rashi-detail-price">
              <strong>₹{product.price}</strong>
              <span>{RASHI_OFFER.label} · per piece</span>
            </p>
            <p>
              A beaded woven-cord Rakhi with a {product.name} zodiac plaque.
            </p>
            <div className="rashi-order-note">
              <strong>Confirm your piece with us</strong>
              <p>
                Availability, fit, exact materials and delivery are confirmed by
                enquiry before you pay.
              </p>
            </div>
            <div className="ritual-kit-summary">
              <strong>{ritualKit.shortLabel}</strong>
              <p>{ritualKit.summary}</p>
              <Link to="/" hash="ritual-kit" className="text-link">
                See the ritual kit →
              </Link>
            </div>
            <a
              className="rashi-primary"
              href={rashiEnquiry(product)}
              target="_blank"
              rel="noreferrer"
            >
              Enquire on WhatsApp <ArrowRight size={18} aria-hidden="true" />
            </a>
            <p className="rashi-small">
              Opens WhatsApp with this piece and price. No payment or order is
              placed.
            </p>
            <Link to="/contact" className="rashi-text-link">
              Prefer another way? Contact us
            </Link>
            <details open>
              <summary>About the photograph &amp; materials</summary>
              <p>
                The image shows the cord, beads, zodiac plaque and gold-tone
                accents. Ask us for the exact materials and dimensions of your
                chosen piece.
              </p>
            </details>
            <details>
              <summary>Fit, care &amp; delivery</summary>
              <p>
                Send your wrist measurement for fit advice. Keep the cord dry
                and away from perfumes and harsh cleaners. Confirm dispatch,
                shipping charges and return terms before payment.
              </p>
            </details>
            <details>
              <summary>Offer details</summary>
              <p>
                Introductory price ₹899 per piece. Delivery is confirmed
                separately. {ritualKit.headline}
              </p>
            </details>
          </div>
        </section>
        <section className="rashi-related">
          <div className="rashi-section-heading">
            <h2>More zodiac designs</h2>
            <Link to="/rashi" hash="rashi-collection">
              Explore all 12 signs →
            </Link>
          </div>
          <div className="rashi-product-grid">
            {rashiCatalogue
              .filter((item) => item.slug !== product.slug)
              .slice(0, 4)
              .map((item) => (
                <RashiCard key={item.slug} product={item} />
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
