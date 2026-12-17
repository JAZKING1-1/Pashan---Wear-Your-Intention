import { site, kitText, stories, setImage, pieces } from "@/data/sankalp";
import type { Collection } from "@/data/products";
function schema(value: object) {
  return {
    type: "application/ld+json",
    children: JSON.stringify({
      "@context": "https://schema.org",
      ...value,
    }).replace(/</g, "\\u003c"),
  };
}
export const house = [
  schema({
    "@type": "Organization",
    "@id": site + "/#brand",
    name: "Pashan",
    url: site + "/",
    description:
      "A Haridwar gemstone jewellery brand creating intention bracelets with ritual kits.",
  }),
  schema({
    "@type": "WebSite",
    name: "Pashan",
    url: site + "/",
    publisher: { "@id": site + "/#brand" },
  }),
];
export function pageHead(
  path: string,
  title: string,
  description: string,
  photo = setImage("amethyst"),
) {
  const url = site + path;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: site + photo },
      {
        property: "og:type",
        content: path.startsWith("/products/") ? "product" : "website",
      },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts:
      path === "/collections"
        ? [
            schema({
              "@type": "ItemList",
              name: "Pashan gemstone bracelets",
              itemListElement: pieces.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: site + "/products/" + p.slug,
                name: p.title,
              })),
            }),
          ]
        : [],
  };
}
export function productHead(p: Collection) {
  const path = "/products/" + p.slug;
  if (p.isCustom)
    return pageHead(path, "Design a Gemstone Bracelet | Pashan", p.subtitle);
  const text = stories[p.slug];
  const description =
    p.stone +
    " bracelet for " +
    text.word.toLowerCase() +
    " with a complimentary ritual kit. " +
    kitText;
  const head = pageHead(
    path,
    p.stone + " Bracelet for " + text.word + " with Ritual Kit | Pashan",
    description,
    setImage(p.slug),
  );
  head.scripts.push(
    schema({
      "@type": "Product",
      name: p.stone + " Bracelet with Ritual Kit",
      description,
      image: [p.image, setImage(p.slug)].map((src) => site + src),
      url: site + path,
      brand: { "@type": "Brand", name: "Pashan" },
      offers: {
        "@type": "Offer",
        price: p.price,
        priceCurrency: "INR",
        url: site + path,
        seller: { "@id": site + "/#brand" },
      },
    }),
    schema({
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Pashan", "/"],
        ["Bracelets", "/collections"],
        [p.stone, path],
      ].map(([name, path], i) => ({
        "@type": "ListItem",
        name,
        position: i + 1,
        item: site + path,
      })),
    }),
  );
  return head;
}
