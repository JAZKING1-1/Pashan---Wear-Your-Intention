import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useRef, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { StoneEdit, RitualBox } from "@/components/StoneEdit";
import { StoneGuide } from "@/components/StoneGuide";
import { formatPrice } from "@/lib/cart";
import { stories, pieces, giftNotes } from "@/data/sankalp";
import { pageHead } from "@/lib/discovery";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "/",
      "Pashan | Gemstone Bracelets & Ritual Kits from Haridwar",
      "Shop handcrafted gemstone bracelets by intention. Every Pashan bracelet comes with a complimentary ritual kit, 100 ml Ganga Jal from Har Ki Pauri and dhoop cones.",
      "/images/print/tiger-eye.webp",
    ),
  component: Home,
});
const featured = [pieces[0], pieces[1], pieces[2], pieces[3]];
const portraits = [
  {
    slug: "tiger-eye",
    stone: "Tiger Eye",
    alt: "Golden Tiger Eye beads on a wrist above the turquoise Ganga",
  },
  {
    slug: "amethyst",
    stone: "Amethyst",
    alt: "Violet Amethyst beads on sunlit linen under marigolds",
  },
];
function RiverPortrait() {
  const [slide, choose] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const change = (step: number) =>
    choose((i) => (i + step + portraits.length) % portraits.length);
  const p = portraits[slide];
  const piece = pieces.find((item) => item.slug === p.slug)!;
  return (
    <div
      className="river-frame"
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current =
          e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchCancel={() => {
        start.current = null;
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const dx = e.changedTouches[0].clientX - start.current.x;
        const dy = e.changedTouches[0].clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5)
          change(dx < 0 ? 1 : -1);
      }}
    >
      <Link
        className="river-portrait"
        to="/products/$slug"
        params={{ slug: p.slug }}
        aria-label={"Shop " + p.stone}
      >
        <img
          key={p.slug}
          fetchPriority="high"
          src={"/images/print/" + p.slug + ".webp"}
          alt={p.alt}
        />
      </Link>
      <svg
        className="river-sky"
        viewBox="0 0 770 612"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor">
          <circle cx="390" cy="306" r="361" opacity=".58" strokeWidth=".75" />
          <circle
            cx="390"
            cy="306"
            r="352"
            opacity=".42"
            strokeDasharray="1 8"
          />
          <circle cx="390" cy="306" r="347" opacity=".32" strokeWidth=".5" />
        </g>
        <g className="glint" fill="currentColor">
          <path d="M65 125Q66 146 79 147Q66 148 65 169Q64 148 51 147Q64 146 65 125" />
          <circle cx="37" cy="231" r="3" />
          <circle cx="29" cy="306" r="2.5" />
          <path d="M67 453l5 9-5 9-5-9Z" />
        </g>
      </svg>
      <div className="river-controls">
        <Link
          aria-live="polite"
          aria-atomic="true"
          to="/products/$slug"
          params={{ slug: p.slug }}
        >
          {p.stone} · {formatPrice(piece.price)} <ArrowUpRight size={17} />
        </Link>
        <div role="group" aria-label="Choose a featured photo">
          {portraits.map((photo, i) => (
            <button
              type="button"
              key={photo.slug}
              onClick={() => choose(i)}
              aria-pressed={slide === i}
              aria-label={"Show " + photo.stone}
            >
              <span aria-hidden="true" />
              {stories[photo.slug].word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
function Home() {
  return (
    <SiteLayout>
      <div className="ps-store">
        <section className="river-cover" aria-label="Featured bracelets">
          <div className="river-lead">
            <span className="ps-cap">Pashan &nbsp;·&nbsp; Haridwar, India</span>
            <h1>
              Wear your
              <br />
              <em>intention.</em>
            </h1>
            <p>
              Gemstone bracelets for everyday wear. Each comes with Ganga Jal
              from Har Ki Pauri, dhoop and a ritual card.
            </p>
            <div>
              <Link to="/collections" className="ps-btn">
                Shop bracelets <ArrowRight size={17} />
              </Link>
              <Link to="/" hash="stone-guide" className="ps-line">
                Find my stone
              </Link>
            </div>
          </div>
          <RiverPortrait />
        </section>
        <section className="ps-wrap">
          <div className="ps-title">
            <div>
              <span className="ps-cap">
                Seven designs · {formatPrice(pieces[0].price)} each
              </span>
              <h2>
                The bracelet <em>collection</em>
              </h2>
            </div>
            <Link className="ps-line" to="/collections">
              View all seven <ArrowRight size={15} />
            </Link>
          </div>
          <StoneEdit list={featured} />
        </section>
        <StoneGuide />
        <RitualBox />
        <section className="ps-wrap ps-moments">
          <span className="ps-cap">Notes to send with a gift</span>
          <h2>
            For their <em>next chapter.</em>
          </h2>
          {featured.map((item) => (
            <Link
              key={item.slug}
              to="/products/$slug"
              params={{ slug: item.slug }}
            >
              <span>{giftNotes[item.slug][0]}</span>
              <em>“{giftNotes[item.slug][1]}”</em>
              <span>
                {item.stone} <ArrowUpRight size={17} />
              </span>
            </Link>
          ))}
          <Link to="/journal" className="ps-line dusk-journal">
            See all seven gift ideas <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </SiteLayout>
  );
}
