import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { lazy, Suspense, useState, useEffect, useRef } from "react";
import {
  Minus,
  Plus,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { StoneEdit } from "@/components/StoneEdit";
import { getCollection, type Collection } from "@/data/products";
import {
  purchaseLine,
  stories,
  pieces,
  setImage,
  wristImage,
  kitText,
} from "@/data/sankalp";
import { productHead } from "@/lib/discovery";
import { formatPrice, useCart } from "@/lib/cart";
import { CataloguePhoto } from "@/components/CataloguePhoto";
import "@/styles-product-detail.css";
const Composer = lazy(() =>
  import("@/components/BraceletComposer").then((m) => ({
    default: m.BraceletComposer,
  })),
);
export const Route = createFileRoute("/products/$slug")({
  loader: ({ params }) => {
    const product = getCollection(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) =>
    loaderData
      ? productHead(loaderData)
      : {
          meta: [
            { title: "Bracelet unavailable | Pashan" },
            { name: "robots", content: "noindex" },
          ],
        },
  component: ProductPage,
});
function ProductPage() {
  const product = Route.useLoaderData();
  return (
    <SiteLayout>
      {product.isCustom ? (
        <div className="atelier-page">
          <Suspense
            fallback={<p className="ps-wrap">Preparing the design table…</p>}
          >
            <Composer key={product.slug} product={product} />
          </Suspense>
        </div>
      ) : (
        <Piece key={product.slug} p={product} />
      )}
    </SiteLayout>
  );
}
function Piece({ p }: { p: Collection }) {
  const [slide, setSlide] = useState(0);
  const [qty, choose] = useState(1);
  const { add, open } = useCart();
  const action = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const [mobileBag, showMobileBag] = useState(false);
  useEffect(() => {
    const target = action.current;
    if (!target || !("IntersectionObserver" in window)) return;
    const watcher = new IntersectionObserver(
      ([entry]) =>
        showMobileBag(
          !entry.isIntersecting && entry.boundingClientRect.top > 0,
        ),
      { rootMargin: "0px 0px 8px 0px" },
    );
    watcher.observe(target);
    return () => watcher.disconnect();
  }, []);
  const story = stories[p.slug];
  const report: Record<string, string> = {
    "tiger-eye": "362739",
    amethyst: "362742",
    lava: "362741",
  };
  const reference = report[p.slug];
  const portrait = p.slug === "tiger-eye" || p.slug === "amethyst";
  const images = [
    p.image,
    setImage(p.slug),
    ...(portrait ? ["/images/print/" + p.slug + ".webp"] : []),
    wristImage(p.slug),
    ...p.images.slice(1),
  ];
  const captions = [
    p.imageAlts[0],
    p.stone + " bracelet with the Pashan ritual kit",
    ...(portrait
      ? [
          p.stone +
            (p.slug === "amethyst"
              ? " styled beside marigolds"
              : " styled by the Ganga"),
        ]
      : []),
    p.stone + " styling example on wrist",
    ...p.imageAlts.slice(1),
  ];
  return (
    <div className="ps-store">
      {mobileBag && !open && (
        <div className="ps-mobile-buy">
          <span>{p.stone}</span>
          <button className="ps-btn" onClick={() => add(purchaseLine(p), qty)}>
            Add to bag · {formatPrice(qty * p.price)}
          </button>
        </div>
      )}
      <div className="ps-wrap ps-product">
        <nav>
          <Link to="/">Home</Link> / <Link to="/collections">Bracelets</Link> /{" "}
          {p.stone}
        </nav>
        <div className="ps-detail">
          <div className="ps-gallery" ref={gallery}>
            <div className="ps-stage">
              {slide === 0 ? (
                <CataloguePhoto
                  slug={p.slug}
                  priority
                  sizes="(max-width:760px) 95vw, 48vw"
                />
              ) : (
                <img
                  className={
                    portrait && slide === 2 ? "river-detail" : undefined
                  }
                  src={images[slide]}
                  alt={captions[slide]}
                />
              )}
              <button
                aria-label="Previous photograph"
                onClick={() =>
                  setSlide((slide + images.length - 1) % images.length)
                }
              >
                <ChevronLeft size={19} />
              </button>
              <button
                aria-label="Next photograph"
                onClick={() => setSlide((slide + 1) % images.length)}
              >
                <ChevronRight size={19} />
              </button>
            </div>
            <div>
              {images.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setSlide(i)}
                  aria-label={captions[i]}
                  aria-pressed={i === slide}
                >
                  <img alt="" src={src} loading="lazy" />
                </button>
              ))}
            </div>
          </div>
          <div className="ps-copy">
            <span className="ps-cap">
              {story.word} &nbsp; / &nbsp; {story.occasion}
            </span>
            <h1>{p.stone} Bracelet</h1>
            <strong>{formatPrice(p.price)}</strong>
            <blockquote>“{story.note}”</blockquote>
            <p>
              {story.look} {story.practice}
            </p>
            <div className="ps-kit">
              <button
                onClick={() => {
                  setSlide(1);
                  gallery.current?.scrollIntoView({ block: "nearest" });
                }}
                aria-label="Show inside the gift box"
              >
                <img alt="" src={setImage(p.slug)} loading="lazy" />
              </button>
              <div>
                <h3>
                  <Check size={15} /> Complimentary ritual kit
                </h3>
                <p>{kitText}</p>
              </div>
            </div>
            <div className="ps-action" ref={action}>
              <div>
                <button
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => choose(qty - 1)}
                >
                  <Minus size={16} />
                </button>
                <output>{qty}</output>
                <button
                  aria-label="Increase quantity"
                  disabled={qty >= 20}
                  onClick={() => choose(qty + 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                className="ps-btn"
                onClick={() => add(purchaseLine(p), qty)}
              >
                Add to bag · {formatPrice(qty * p.price)}{" "}
                <ArrowRight size={17} />
              </button>
            </div>
            <p className="ps-pay">
              Complimentary delivery in India &nbsp; · &nbsp; Secure Razorpay
              checkout
            </p>
            {reference && (
              <details>
                <summary>View sample lab report · HRG {reference}</summary>
                <p>
                  HRG examined a sample {p.stone} bracelet. This report applies
                  to the sample shown. Individual bracelets vary.{" "}
                  <a
                    href={
                      "https://hrgcertification.com/upload/product/" +
                      reference +
                      ".jpg"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open the original HRG record ↗
                  </a>
                </p>
              </details>
            )}
            <details>
              <summary>Size, finish &amp; care</summary>
              <p>
                {p.beadSize} beads.{" "}
                {p.slug === "amethyst"
                  ? "Approx. 19 cm bracelet. "
                  : p.slug === "dhan-yog"
                    ? "Approx. 20 cm bracelet. "
                    : ""}
                Measure a bracelet you already wear and{" "}
                <Link to="/contact">ask about fit</Link> before ordering if
                unsure. Colour and markings vary. Keep dry, roll gently over
                your hand and wipe with a soft cloth.
              </p>
            </details>
            <details>
              <summary>What’s in my box?</summary>
              <p>
                One {p.stone} bracelet in a Pashan gift box, with {kitText} The
                kit is included in the price.{" "}
                <Link to="/rituals">Read the first-wear ritual.</Link>
              </p>
            </details>
            <details>
              <summary>Delivery &amp; order help</summary>
              <p>
                Pashan arranges dispatch with its shipping partner. Keep your
                Razorpay reference and{" "}
                <Link to="/track-order">request a delivery update</Link>. For
                help with a return or a specific delivery date,{" "}
                <Link to="/contact">contact us</Link> before ordering.
              </p>
            </details>
          </div>
        </div>
      </div>
      <section className="ps-wrap ps-related">
        <h2>Other intentions</h2>
        <StoneEdit list={pieces.filter((x) => x.slug !== p.slug).slice(0, 4)} />
      </section>
    </div>
  );
}
