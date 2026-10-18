import { Link } from "@tanstack/react-router";
import { HeroSectionIndicator } from "./HeroSectionIndicator";
import { motion, useReducedMotion } from "framer-motion";
import { heroCopy, homepageSections } from "@/data/i18n";
import { heroPhoto } from "@/data/product-photography";
import "@/styles-hero.css";

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function HeroRedesign() {
  const reduced = useReducedMotion();
  const photo = heroPhoto();

  const enter = (delay: number) =>
    reduced
      ? ({ initial: { opacity: 1 } } as const)
      : ({
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: EASE },
        } as const);

  return (
    <section
      id="pashan-hero"
      className="pashan-hero"
      aria-label="PASHAN — Wear Your Intention"
    >
      <div className="hero-stage">
        <motion.div className="hero-copy" {...enter(0.05)}>
          <p className="hero-eyebrow">{heroCopy.eyebrow}</p>

          <h1 className="hero-headline">
            <span className="hero-line">
              <span>Wear your</span>
            </span>
            <span className="hero-line">
              <span>intention.</span>
            </span>
          </h1>

          <p className="hero-secondary">{heroCopy.headline}</p>

          <p className="hero-body">{heroCopy.body}</p>

          <div className="hero-actions">
            <Link to="/find-your-bracelet" className="hero-btn hero-btn-solid">
              Find your bracelet <span aria-hidden="true">→</span>
            </Link>
            <Link to="/collections" className="hero-btn hero-btn-quiet">
              Explore collections <span aria-hidden="true">→</span>
            </Link>
          </div>

          <p className="hero-kit-note">
            <svg
              className="hero-kit-note-icon"
              aria-hidden="true"
              focusable={false}
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="m9.5 14.5 6.8-3.4-1.4-2.2-5.4 2.7-2.9-4.6 4.6-1.2 3.4-4.2 3.4 4.2 4.6 1.2-5.4 2.7-1.4 2.2 6.8 3.4-1.4-2.2L15.2 7l-2.9 4.6z"
                fill="currentColor"
              />
            </svg>
            {heroCopy.kit}
          </p>
        </motion.div>

        <motion.figure className="hero-product" {...enter(0.16)}>
          <img
            src={photo.src}
            srcSet={photo.srcSet}
            sizes={photo.sizes}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            fetchPriority="high"
            decoding="async"
          />
          <figcaption className="hero-product-credit">
            <Link to="/products/$slug" params={{ slug: "tiger-eye" }}>
              <span className="hero-credit-stone">Tiger Eye</span>
              <span className="hero-credit-collection">
                The Leadership Collection
              </span>
            </Link>
          </figcaption>
        </motion.figure>
      </div>

      <div className="hero-masthead-actions">
        <button
          type="button"
          className="hero-rail-reset"
          aria-label="Revert to full hero view"
        >
          <svg
            aria-hidden
            focusable={false}
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 3 4 7v2c0 1.7 1 3.2 2.4 3.6l.8.1.4 1.6L10 10.4l4.8 2.4.4-1.6.8-.1C12.9 11.2 14 10.3 14 9V5.5L10 3z"
              fill="currentColor"
            />
          </svg>
          <span>Reveal the full scene</span>
        </button>
      </div>

      <HeroSectionIndicator
        sections={[...homepageSections]}
        onNavigate={(id) => {
          const section = document.getElementById(id);
          if (section) {
            section.scrollIntoView({
              behavior: reduced ? "auto" : "smooth",
              block: "start",
            });
          }
        }}
      />
    </section>
  );
}
