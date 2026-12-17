import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { StoneEdit, RitualBox, NumberTeaser } from "@/components/StoneEdit";
import { stories, pieces, wristImage } from "@/data/sankalp";
import { pageHead } from "@/lib/discovery";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "/",
      "Pashan | Gemstone Bracelets & Ritual Kits from Haridwar",
      "Shop handcrafted gemstone bracelets by intention. Every Pashan bracelet comes with a complimentary ritual kit, 100 ml Ganga Jal from Har Ki Pauri and dhoop cones.",
    ),
  component: Home,
});
const featured = [pieces[0], pieces[1], pieces[2], pieces[3]];
function Home() {
  const [slide, choose] = useState(0);
  const p = featured[slide];
  return (
    <SiteLayout>
      <div className="ps-store">
        <section className="ps-hero" aria-label="Featured bracelets">
          <Link
            className="ps-photo"
            to="/products/$slug"
            params={{ slug: p.slug }}
            aria-label={"View " + p.stone}
          >
            <img
              key={p.slug}
              fetchPriority="high"
              alt={p.stone + " bracelet styled on a wrist"}
              src={wristImage(p.slug)}
            />
          </Link>
          <div className="ps-lead">
            <span className="ps-cap">
              Gemstone jewellery &nbsp; / &nbsp; Haridwar, India
            </span>
            <h1>
              Wear your
              <br />
              <em>intention.</em>
            </h1>
            <p>
              A little reminder on your wrist of a promise you made to yourself.
            </p>
            <div>
              <Link to="/collections" className="ps-btn">
                Shop bracelets <ArrowRight size={17} />
              </Link>
              <Link to="/find-your-bracelet" className="ps-line">
                Find my stone
              </Link>
            </div>
          </div>
          <div className="ps-switch">
            <Link
              aria-live="polite"
              to="/products/$slug"
              params={{ slug: p.slug }}
            >
              {p.stone} &nbsp;·&nbsp; {stories[p.slug].word}
              <ArrowUpRight size={17} />
            </Link>
            <div>
              <button
                onClick={() => choose((slide + 3) % 4)}
                aria-label="Previous bracelet"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => choose((slide + 1) % 4)}
                aria-label="Next bracelet"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
        <section className="ps-wrap">
          <div className="ps-title">
            <div>
              <span className="ps-cap">The signature collection</span>
              <h2>Choose your intention</h2>
            </div>
            <Link className="ps-line" to="/collections">
              View all seven <ArrowRight size={15} />
            </Link>
          </div>
          <StoneEdit list={featured} />
        </section>
        <NumberTeaser />
        <RitualBox />
        <section className="ps-wrap ps-moments">
          <span className="ps-cap">A gift with a message</span>
          <h2>For someone starting something.</h2>
          {featured.map((item) => (
            <Link
              key={item.slug}
              to="/products/$slug"
              params={{ slug: item.slug }}
            >
              <span>{stories[item.slug].occasion}</span>
              <em>“{stories[item.slug].note}”</em>
              <span>
                {item.stone} <ArrowUpRight size={17} />
              </span>
            </Link>
          ))}
        </section>
      </div>
    </SiteLayout>
  );
}
