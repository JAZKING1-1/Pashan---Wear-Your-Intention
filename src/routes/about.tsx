import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteLayout } from "@/components/SiteLayout";
import { RitualBox } from "@/components/StoneEdit";
import { pageHead } from "@/lib/discovery";

export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "/about",
      "Our Story | Pashan, Haridwar",
      "Why we make gemstone bracelets in Haridwar, what a sankalp means to us and how to choose a stone for someone you know.",
      "/images/print/amethyst.webp",
    ),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <div className="ps-store">
        <section className="river-cover dusk-story">
          <div className="river-lead">
            <span className="ps-cap">Our story · Haridwar</span>
            <h1>
              A promise <br />
              <em>you can wear.</em>
            </h1>
            <p>
              At Pashan, a bracelet starts with an ordinary moment. The breath
              before you walk into a new job. The minute you give yourself
              before opening your phone.
            </p>
            <div>
              <Link className="ps-btn" to="/collections">
                Explore the bracelets <ArrowRight size={16} />
              </Link>
            </div>
          </div>
          <div className="river-frame">
            <Link
              className="river-portrait"
              to="/products/$slug"
              params={{ slug: "amethyst" }}
              aria-label="See Amethyst"
            >
              <img
                src="/images/print/amethyst.webp"
                alt="Amethyst beads on sunlit linen beside marigolds"
                fetchPriority="high"
              />
            </Link>
          </div>
        </section>
        <section className="dusk-promise">
          <span className="ps-cap">
            Sankalp &nbsp; · &nbsp; <span lang="hi">संकल्प</span>
          </span>
          <h2>
            What would you like to <em>remember?</em>
          </h2>
          <p>
            A sankalp is an intention you choose. Ours can be as small as “I’ll
            speak up once today.” When the beads touch your wrist, you have a
            reason to remember it.
          </p>
        </section>
        <RitualBox />
        <section className="ps-article">
          <h2>
            Choose by <em>what you notice.</em>
          </h2>
          <p>
            Turn Tiger Eye in the light and a honey-coloured stripe shifts
            across the bead. Lava has tiny pits you can feel. Amethyst can run
            from pale violet to deep plum. Look closely at the original photos
            on each bracelet page. Colour and markings vary from piece to piece.
          </p>
          <p>
            Our <Link to="/find-your-bracelet">stone quiz</Link> starts with
            what you like to wear. The{" "}
            <Link to="/rashi">Rashi and birth number guide</Link> offers a
            symbolic pairing. Both give you a place to start.
          </p>
          <Link to="/journal" className="ps-line">
            Choose a gift <ArrowRight size={16} />
          </Link>
        </section>
      </div>
    </SiteLayout>
  );
}
