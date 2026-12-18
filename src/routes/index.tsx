import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRef, useState } from "react";
import { SiteLayout } from "@/components/SiteLayout";
import { StoneEdit, RitualBox, NumberTeaser } from "@/components/StoneEdit";
import { stories, pieces } from "@/data/sankalp";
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
const giftNotes: Record<string, [string, string]> = {
  amethyst: [
    "For a busy friend",
    "I hope your mornings feel a little more yours.",
  ],
  "tiger-eye": [
    "The first day at work",
    "You earned that seat. Take up space.",
  ],
  pyrite: [
    "Their first pay day",
    "Here’s to the first of many things you’ll build.",
  ],
  "dhan-yog": ["A plan you share", "I’m in. Let’s put a date on that dream."],
};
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
      <img
        className="river-sun"
        src="/images/print/surya.webp"
        alt=""
        width="460"
        height="460"
      />
      <div className="river-controls">
        <Link
          aria-live="polite"
          aria-atomic="true"
          to="/products/$slug"
          params={{ slug: p.slug }}
        >
          <span>
            {p.stone}
            <small>{stories[p.slug].word}</small>
          </span>
          <ArrowUpRight size={17} />
        </Link>
        <button
          type="button"
          onClick={() => change(-1)}
          aria-label="Previous bracelet"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => change(1)}
          aria-label="Next bracelet"
        >
          <ChevronRight size={18} />
        </button>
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
            <span className="ps-cap">Gemstone jewellery from Haridwar</span>
            <h1>
              Wear your
              <br />
              <em>intention.</em>
            </h1>
            <p>
              Choose a promise to yourself. Carry it on your wrist, one bead at
              a time.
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
          <RiverPortrait />
        </section>
        <section className="ps-wrap">
          <div className="ps-title">
            <div>
              <span className="ps-cap">The signature collection</span>
              <h2>
                Choose your <em>stone</em>
              </h2>
            </div>
            <Link className="ps-line" to="/collections">
              View all seven <ArrowRight size={15} />
            </Link>
          </div>
          <StoneEdit list={featured} />
        </section>
        <RitualBox />
        <NumberTeaser />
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
        </section>
      </div>
    </SiteLayout>
  );
}
