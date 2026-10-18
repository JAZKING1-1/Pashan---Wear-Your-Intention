import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { ProductCard } from "@/components/ProductCard";
import { DailyNote } from "@/components/DailyNote";
import { collections, intentions } from "@/data/products";
import { heroPhoto } from "@/data/product-photography";
import { useI18n } from "@/lib/i18n";
import { HeroRedesign } from "@/components/HeroRedesign";
import { SacredStories } from "@/components/SacredStories";
import { LightPassage } from "@/components/LightPassage";
import { BotanicalSeal } from "@/components/CraftOrnaments";
import { CataloguePhoto } from "@/components/CataloguePhoto";
import { PackagingShowcase } from "@/components/PackagingShowcase";
import "@/styles-ritual.css";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PASHAN — Wear Your Intention" },
      {
        name: "description",
        content:
          "Natural stone bracelets and objects of intention. A complimentary ritual kit with every PASHAN product.",
      },
    ],
    links: [
      // Hero photography is the LCP element — start fetching immediately.
      { rel: "preload", as: "image", href: heroPhoto().src },
      { rel: "stylesheet", href: "./_index.css" },
    ],
  }),
  component: Index,
});

/**
 * The homepage tells one story, in this order:
 *   1. the house and its intention-led bracelets   (hero)
 *   2. the collection to begin with                (four bracelets)
 *   3. the ritual kit that accompanies a piece      (packaging)
 *   4. the bracelet made to your own sequence       (making table)
 *   5. begin with an intention                      (stone index)
 *   6. the stories and the craft behind the house   (stories, then the story)
 *   7. a small daily ritual                         (daily note)
 *   8. one simple next step                         (weekly note)
 *
 * Surfaces alternate paper / warm neutral / espresso. Only the kit band carries
 * a photograph behind the type; the hero keeps copy and product separate.
 */
function Index() {
  const { t } = useI18n();
  return (
    <SiteLayout>
      <div className="ritual-home">
        <HeroRedesign />

        <section
          id="pashan-shop"
          className="makeover-products section-space surface-paper"
          aria-labelledby="featured-bracelets-title"
        >
          <div className="container-luxe">
            <div className="makeover-heading">
              <div>
                <p className="eyebrow">Explore our bracelets</p>
                <h2 id="featured-bracelets-title">{t("featured")}</h2>
                <p className="makeover-section-description">
                  Natural light. Individual character. A stone for the everyday.
                </p>
              </div>
              <Link to="/collections" className="text-link">
                View all <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div className="atelier-grid">
              {collections
                .filter((item) => !item.isCustom)
                .slice(0, 4)
                .map((product, index) => (
                  <ProductCard
                    key={product.slug}
                    product={product}
                    index={index}
                  />
                ))}
            </div>
          </div>
        </section>

        <section id="pashan-ritual-kit" aria-label="The ritual kit">
          <PackagingShowcase />
        </section>

        <section
          id="pashan-create"
          className="makeover-builder section-space container-luxe"
        >
          <div className="makeover-builder-copy">
            <p className="eyebrow">Your stones. Your direction.</p>
            <h2>{t("makeTitle")}</h2>
            <p>{t("makeBody")}</p>
            <ol>
              <li>
                <b>1</b> Choose your stones
              </li>
              <li>
                <b>2</b> Find your fit
              </li>
              <li>
                <b>3</b> Review your design
              </li>
            </ol>
            <Link
              to="/products/$slug"
              params={{ slug: "make-your-own" }}
              className="btn-dark"
            >
              Start creating →
            </Link>
          </div>
          <LightPassage>
            <figure className="making-photo-table">
              <div className="making-photo-heading" lang="en" dir="ltr">
                <span>At the making table</span>
                <BotanicalSeal />
              </div>
              <CataloguePhoto
                slug="make-your-own"
                sizes="(max-width:900px) 85vw, 480px"
              />
              <figcaption lang="en" dir="ltr">
                <span>Many stones. One personal direction.</span> An existing
                Dhan Yog piece, shown for inspiration. Your own sequence takes
                shape in the making table.
              </figcaption>
            </figure>
          </LightPassage>
        </section>

        <section
          id="pashan-stones"
          className="makeover-finder section-space surface-warm"
        >
          <div className="container-luxe">
            <p className="eyebrow">Find a stone you connect with</p>
            <h2>Begin with what you want to carry.</h2>
            <div className="makeover-intentions">
              {intentions.slice(0, 6).map((item) => (
                <Link
                  key={item.key}
                  to="/products/$slug"
                  params={{ slug: item.slug }}
                >
                  {item.label}
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
            <Link to="/find-your-bracelet" className="text-link">
              Use the stone finder <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section id="pashan-stories" aria-label="Stories and craft">
          <SacredStories />
        </section>

        <section
          className="makeover-story container-luxe section-space surface-paper"
          aria-labelledby="house-story-title"
        >
          <figure className="makeover-story-image">
            <img
              src="/images/originals/dhan-yog-3-960.webp"
              srcSet="/images/originals/dhan-yog-3-480.webp 480w, /images/originals/dhan-yog-3-960.webp 960w"
              sizes="(max-width:900px) 90vw, 40vw"
              width={960}
              height={1707}
              decoding="async"
              alt="A mixed-stone PASHAN bracelet held in an open hand in sunlight"
              loading="lazy"
            />
            <figcaption lang="en" dir="ltr">
              In the light, every stone tells a different story.
            </figcaption>
          </figure>
          <div>
            <p className="eyebrow">Objects of intention</p>
            <h2 id="house-story-title">Ancient symbols, modern desire.</h2>
            <p>
              We do not promise magic. We make meaningful objects: natural
              stones, honest symbolism, fine presentation, and a daily
              invitation to choose deliberately.
            </p>
            <blockquote>
              “A creation is born when one keeps the faith and finds the divine
              madness within.”
            </blockquote>
            <Link to="/about" className="text-link">
              {t("story")} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <DailyNote />

        <section className="makeover-newsletter section-space surface-espresso">
          <div className="container-luxe">
            <p className="eyebrow">{t("weekly")}</p>
            <h2>One thoughtful email each week.</h2>
            <p>Stone stories, care notes and new pieces. No daily messages.</p>
            <Link to="/contact" className="btn-paper">
              Join through our contact page →
            </Link>
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
