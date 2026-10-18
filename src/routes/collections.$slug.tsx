import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { LaunchPrice } from "@/components/LaunchPrice";
import { collections, getCollection } from "@/data/products";
import { formatPrice, useCart } from "@/lib/cart";
import { ritualKit } from "@/data/ritual-kit";
import "@/styles-collections.css";

export const Route = createFileRoute("/collections/$slug")({
  loader: ({ params }) => {
    const c = getCollection(params.slug);
    if (!c) throw notFound();
    return c;
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — PASHAN` },
          { name: "description", content: loaderData.story.slice(0, 155) },
          { property: "og:title", content: `${loaderData.title} — PASHAN` },
          { property: "og:description", content: loaderData.intention },
          { property: "og:image", content: loaderData.image },
        ]
      : [{ title: "Collection — PASHAN" }],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="container-luxe empty-page">
        <div className="eyebrow">Not found</div>
        <h1>This collection could not be located.</h1>
        <Link to="/collections" className="btn-ghost">
          All collections
        </Link>
      </div>
    </SiteLayout>
  ),
  errorComponent: ({ reset }) => (
    <SiteLayout>
      <div className="container-luxe empty-page">
        <div className="eyebrow">Something went wrong</div>
        <h1>The collection did not load.</h1>
        <button type="button" onClick={reset} className="btn-ghost">
          Try again
        </button>
      </div>
    </SiteLayout>
  ),
  component: CollectionPage,
});

/**
 * A collection page: one photograph, the stone's own words, and the way to buy
 * or read the full product page. Body copy and headings use the shared scale,
 * so this page and the product page now read as the same document.
 */
function CollectionPage() {
  const c = Route.useLoaderData();
  const { add } = useCart();
  const related = collections.filter((x) => x.slug !== c.slug).slice(0, 3);

  return (
    <SiteLayout>
      <div className="collection-detail container-luxe">
        <nav className="collection-detail-nav" aria-label="Breadcrumb">
          <Link to="/collections">All collections</Link>
          <span aria-hidden="true">/</span>
          <strong>{c.stone}</strong>
        </nav>

        <section className="collection-detail-hero">
          <div className="collection-detail-photo">
            <img
              src={c.image}
              alt={`${c.stone} bracelet`}
              width={1200}
              height={1200}
              decoding="async"
              fetchPriority="high"
            />
          </div>
          <div className="collection-detail-copy">
            <p className="eyebrow">{c.name} collection</p>
            <h1 className="collection-detail-title">
              {c.stone} <em>bracelet</em>
            </h1>
            <p className="collection-detail-intention">{c.intention}</p>
            <p className="collection-detail-story">{c.story}</p>

            <div className="collection-detail-qualities">
              <p className="eyebrow">Traditionally associated with</p>
              <ul>
                {c.qualities.map((q: string) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="collection-detail-buy">
              <LaunchPrice price={c.price} compareAtPrice={c.compareAtPrice} />
              <span className="collection-detail-kit">
                {ritualKit.shortLabel}
              </span>
            </div>

            <div className="collection-detail-actions">
              <button
                type="button"
                onClick={() =>
                  add({
                    slug: c.slug,
                    name: c.title,
                    stone: c.stone,
                    price: c.price,
                    image: c.image,
                  })
                }
                className="btn-gold"
              >
                Add to bag · {formatPrice(c.price)}
              </button>
              <Link
                to="/products/$slug"
                params={{ slug: c.slug }}
                className="btn-ghost"
              >
                Product details
              </Link>
            </div>
          </div>
        </section>

        <section className="collection-detail-notes surface-warm">
          <div>
            <p className="eyebrow">The ritual</p>
            <h2>When to wear it.</h2>
            <p>{c.ritual}</p>
          </div>
          <div>
            <p className="eyebrow">The stone</p>
            <h2>{c.stone}.</h2>
            <p>
              Long valued for its quiet symbolism, {c.stone.toLowerCase()} has
              historically been associated with{" "}
              {c.qualities.map((q: string) => q.toLowerCase()).join(", ")}.
              PASHAN selects each stone for natural quality and finishes each
              piece by hand.
            </p>
          </div>
        </section>
      </div>

      <section
        className="ritual-kit-summary container-luxe"
        aria-labelledby="collection-ritual-kit-title"
      >
        <p className="eyebrow">{ritualKit.shortLabel}</p>
        <h2 id="collection-ritual-kit-title">{ritualKit.headline}</h2>
        <p>{ritualKit.summary}</p>
        <Link to="/" hash="ritual-kit" className="text-link">
          See the ritual kit <span aria-hidden="true">→</span>
        </Link>
      </section>

      <section className="collection-related container-luxe">
        <p className="eyebrow">Other collections</p>
        <h2>Continue exploring.</h2>
        <div className="collection-related-grid">
          {related.map((r) => (
            <Link
              key={r.slug}
              to="/collections/$slug"
              params={{ slug: r.slug }}
              className="collection-related-card"
            >
              <span className="collection-related-photo">
                <img
                  src={r.image}
                  alt={r.stone}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="collection-related-meta">
                <span className="collection-related-name">{r.name}</span>
                <span className="collection-related-stone">{r.stone}</span>
              </span>
              <span className="collection-related-price">
                <LaunchPrice
                  price={r.price}
                  compareAtPrice={r.compareAtPrice}
                  compact
                />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
