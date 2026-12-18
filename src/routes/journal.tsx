import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { pieces, stories, giftNotes } from "@/data/sankalp";
import { pageHead } from "@/lib/discovery";
export const Route = createFileRoute("/journal")({
  head: () =>
    pageHead(
      "/journal",
      "Which Gemstone Bracelet Should I Gift? Seven Ideas | Pashan",
      "Choose a bracelet for a first job, a new routine or a quiet moment. Compare the stones, colours and daily intentions, with a gift note for each.",
    ),
  component: Journal,
});
function Journal() {
  return (
    <SiteLayout>
      <div className="ps-store">
        <article className="ps-article">
          <span className="ps-cap">Pashan journal / Gift guide</span>
          <h1>
            Which bracelet would <em>they wear?</em>
          </h1>
          <p>
            Think about the moment they’ve been telling you about. A first
            salary, an exam, a new city. Choose a colour they already wear, then
            write a few words that belong to that moment.
          </p>
          {pieces.map((p) => {
            const s = stories[p.slug];
            const [occasion, note] = giftNotes[p.slug];
            return (
              <section key={p.slug}>
                <h2>
                  {p.stone} · {occasion}
                </h2>
                <p>{s.look}</p>
                <p>
                  <em>“{note}”</em>
                </p>
                <Link
                  className="ps-line"
                  to="/products/$slug"
                  params={{ slug: p.slug }}
                >
                  See the {p.stone} bracelet →
                </Link>
              </section>
            );
          })}
          <h2>What’s the ritual for?</h2>
          <p>
            Each kit includes Ganga Jal from Har Ki Pauri, dhoop cones and a
            ritual card. The wearer chooses their own intention.{" "}
            <Link to="/rituals">See how the ritual works.</Link>
          </p>
        </article>
      </div>
    </SiteLayout>
  );
}
