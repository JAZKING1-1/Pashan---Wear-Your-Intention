import {
  createFileRoute,
  Link,
  Outlet,
  useRouterState,
} from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { StoneEdit } from "@/components/StoneEdit";
import { StoneGuide } from "@/components/StoneGuide";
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
        <section className="ps-wrap dusk-shop">
          <div className="ps-title">
            <div>
              <span className="ps-cap">Seven designs · ₹899 each</span>
              <h1>
                Gemstone <em>bracelets</em>
              </h1>
            </div>
            <Link to="/find-your-bracelet" className="ps-line">
              Take the stone quiz →
            </Link>
          </div>
          <p>
            Each includes 100 ml of Ganga Jal, dhoop cones and a ritual card.
          </p>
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
            key={choice}
            list={pieces.filter((p) => !choice || p.slug === choice)}
            priority
          />
        </section>
        <StoneGuide />
      </div>
    </SiteLayout>
  );
}
