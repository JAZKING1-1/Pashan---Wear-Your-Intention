import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import { useCart, formatPrice } from "@/lib/cart";
import type { Collection } from "@/data/products";
import { stories, pieces, purchaseLine } from "@/data/sankalp";
import { CataloguePhoto } from "./CataloguePhoto";
export function StoneEdit({
  list = pieces,
  priority = false,
}: {
  list?: Collection[];
  priority?: boolean;
}) {
  const { add } = useCart();
  return (
    <div className="ps-grid">
      {list.map((p, i) => (
        <article key={p.slug}>
          <Link to="/products/$slug" params={{ slug: p.slug }}>
            <CataloguePhoto
              slug={p.slug}
              priority={priority && i < 4}
              sizes="(max-width:760px) 46vw, 23vw"
            />
            <div className="ps-item">
              <div>
                <small>{stories[p.slug].word}</small>
                <h3>{p.stone}</h3>
              </div>
              <span>{formatPrice(p.price)}</span>
            </div>
          </Link>
          <button
            aria-label={"Add " + p.stone + " to bag"}
            onClick={() => add(purchaseLine(p))}
          >
            <Plus size={19} strokeWidth={1.4} />
          </button>
        </article>
      ))}
    </div>
  );
}
export function RitualBox() {
  return (
    <section id="ritual-kit" className="ps-split">
      <figure className="river-postcard">
        <img
          src="/images/print/ganga.webp"
          loading="lazy"
          alt="The Ganga flowing through the foothills in Rishikesh, Uttarakhand"
        />
        <img
          width="900"
          height="900"
          loading="lazy"
          src="/images/sets/tiger-eye.webp"
          alt="Open Pashan box with Tiger Eye, Ganga Jal and dhoop cones"
        />
      </figure>
      <div>
        <span className="ps-cap">Included with every bracelet</span>
        <h2>
          From Haridwar,
          <br />
          <em>with love.</em>
        </h2>
        <p>
          Open your box to find 100 ml of Ganga Jal from Har Ki Pauri, dhoop
          cones and a ritual card. The cleansing kit is yours at no extra
          charge.
        </p>
        <p>
          Choose a quiet moment, hold your bracelet and give one promise a name.
          That’s your <em>sankalp</em>.
        </p>
        <Link to="/rituals" className="ps-line">
          Learn the ritual <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
export function NumberTeaser() {
  return (
    <section className="ps-teaser">
      <div>
        <span className="ps-cap">The angel number finder</span>
        <h2>
          What’s your <em>number?</em>
        </h2>
        <p>
          Enter your birthday to find your number and a little reminder you can
          share.
        </p>
        <Link to="/angel-number" className="ps-line">
          Reveal my number <ArrowRight size={16} />
        </Link>
      </div>
      <div aria-hidden="true" className="river-cards">
        <span>111</span>
        <span>888</span>
        <span>333</span>
      </div>
    </section>
  );
}
