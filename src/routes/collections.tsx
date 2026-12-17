import {
  createFileRoute,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { StoneEdit, NumberTeaser } from "@/components/StoneEdit";
import { pageHead } from "@/lib/discovery";
import { pieces, stories } from "@/data/sankalp";
import { useState } from "react";
export const Route = createFileRoute("/collections")({
  head: () =>
    pageHead(
      "/collections",
      "Shop Gemstone Bracelet Kits by Intention | Pashan",
      "Compare seven stone bracelets, from Amethyst and Tiger Eye to Dhan Yog. See the colours, meanings, prices and ritual kit included with every piece.",
    ),
  component: Collection,
});
function Collection() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [choice, select] = useState("");
  if (path.startsWith("/collections/") && path !== "/collections/")
    return <Outlet />;
  return (
    <SiteLayout>
      <div className="ps-store">
        <section className="ps-wrap">
          <div className="ps-title">
            <div>
              <span className="ps-cap">The signature collection</span>
              <h1>Gemstone bracelets</h1>
            </div>
            <Link to="/find-your-bracelet" className="ps-line">
              Help me choose →
            </Link>
          </div>
          <p>Each bracelet comes with a complimentary Haridwar ritual kit.</p>
          <div
            className="ps-filters"
            role="group"
            aria-label="Shop by intention"
          >
            {["", ...pieces.map((p) => p.slug)].map((slug) => (
              <button
                key={slug}
                aria-pressed={choice === slug}
                onClick={() => select(slug)}
              >
                {slug ? stories[slug].word : "All seven"}
              </button>
            ))}
          </div>
          <StoneEdit
            list={pieces.filter((p) => !choice || p.slug === choice)}
            priority
          />
        </section>
        <NumberTeaser />
      </div>
    </SiteLayout>
  );
}
