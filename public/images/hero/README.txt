Homepage hero photography
=========================

Source
  public/images/product-refresh-source/tiger-eye/tiger-eye-01-primary.png

Prepared display derivative(s)
  public/images/hero/tiger-eye-hero.webp        1122x1402
  public/images/hero/tiger-eye-hero-720.webp     720x900

Preparation
  Run:  node scripts/prepare-hero-photo.mjs
  Method: resize + WebP re-encode only. No crop, no retouch, no colour
          change. The approved master stays the single source of truth.

Current usage
  src/data/product-photography.ts  -> heroPhoto()
  src/routes/index.tsx             -> LCP preload
  src/components/HeroRedesign.tsx  -> homepage hero

Note
  The composition now uses the same approved Tiger Eye photograph as the
  catalogue card and the first gallery view. The first screen should show the
  object being sold, not a separate campaign plate invented for it.
