import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { pageHead } from "@/lib/discovery";
export const Route = createFileRoute("/rituals")({
  head: () =>
    pageHead(
      "/rituals",
      "How to Use a Pashan Ritual Kit with Ganga Jal | Pashan",
      "A quick first-wear ritual with your bracelet, dhoop and Ganga Jal from Har Ki Pauri. Learn what to do with the water and how to care for your beads.",
    ),
  component: Rituals,
});
function Rituals() {
  return (
    <SiteLayout>
      <div className="ps-store">
        <article className="ps-article">
          <span className="ps-cap">The first wear</span>
          <h1>
            How to use your <em>ritual kit</em>
          </h1>
          <p>
            Your Pashan bracelet comes with a complimentary cleansing kit.
            Inside are 100 ml of Ganga Jal from Har Ki Pauri in Haridwar, dhoop
            cones and a ritual card. You can use them in your own tradition or
            simply start with a quiet minute.
          </p>
          <img
            src="/images/sets/amethyst.webp"
            alt="Amethyst bracelet, ritual card, dhoop and 100 ml Ganga Jal inside the Pashan box"
            style={{ objectFit: "contain", background: "#f5ede4" }}
          />
          <h2>01. Make a little space</h2>
          <p>
            Place the bracelet on a clean, dry cloth. Set the Ganga Jal beside
            it as a symbol of a fresh beginning. Keep the beads and elastic dry,
            especially pyrite. The water is for ritual use only.
          </p>
          <h2>02. Choose a sankalp</h2>
          <p>
            A sankalp is an intention you choose for yourself. Pick a sentence
            you can act on today. Try “I’ll give my first ten minutes to the
            thing I keep postponing.”
          </p>
          <p>
            If you use dhoop, place one cone on a heatproof incense holder in a
            ventilated space. Keep it away from children, pets, fabrics and the
            bracelet. Stay with it until it’s out. Skipping incense is fine too.
          </p>
          <h2>03. Take it with you</h2>
          <p>
            Roll the bracelet gently over your hand. When you notice it later,
            take one small step towards your promise. At night, wipe it with a
            soft, dry cloth and put it back in the box.
          </p>
          <Link to="/collections" className="ps-btn">
            Explore the bracelets →
          </Link>
        </article>
      </div>
    </SiteLayout>
  );
}
