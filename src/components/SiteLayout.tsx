import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, X, ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useCart } from "@/lib/cart";
import { useI18n, locales, type Locale } from "@/lib/i18n";
import { CartDrawer } from "./CartDrawer";
import { LuxurySearchOverlay } from "./LuxurySearchOverlay";
import logo from "@/assets/pashan-logo-transparent.png";
import "@/styles-navigation.css";
import "@/storefront.css";
import "@/river.css";

const shop = [
  ["Bracelets", "/collections"],
  ["Find your stone", "/find-your-bracelet"],
  ["Make your own", "/products/make-your-own"],
  ["Rashi collection", "/rashi"],
];
const stories = [
  ["Angel numbers", "/angel-number"],
  ["The ritual", "/rituals"],
  ["Journal", "/journal"],
  ["Our story", "/about"],
];
const help = [
  ["Order help", "/track-order"],
  ["Privacy & orders", "/privacy"],
  ["Contact us", "/contact"],
  ["Your bag", "/cart"],
];
function Links({ items }: { items: string[][] }) {
  return (
    <>
      {items.map(([title, url]) => (
        <Link to={url} key={url}>
          {title}
        </Link>
      ))}
    </>
  );
}
function Header() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [path]);
  return (
    <>
      <Link className="ps-news" to="/" hash="ritual-kit">
        <span aria-hidden="true">✦</span> Complimentary ritual kit with 100 ml
        Ganga Jal <span aria-hidden="true">✦</span>
        <ArrowUpRight size={13} />
      </Link>
      <header className="ps-nav">
        <div>
          <Dialog.Root open={menu} onOpenChange={setMenu}>
            <Dialog.Trigger className="ps-menu" aria-label="Open menu">
              <Menu size={23} strokeWidth={1.5} />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="ps-shade" />
              <Dialog.Content className="ps-panel" aria-describedby={undefined}>
                <div>
                  <Dialog.Title>Explore Pashan</Dialog.Title>
                  <Dialog.Close aria-label="Close menu">
                    <X />
                  </Dialog.Close>
                </div>
                <Links items={shop} />
                <hr />
                <Links items={stories} />
                <hr />
                <Links items={help} />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          <nav aria-label="Shop">
            <Links items={shop.slice(0, 3)} />
          </nav>
        </div>
        <Link className="ps-wordmark" to="/" aria-label="Pashan home">
          <img src={logo} alt="Pashan" />
        </Link>
        <div>
          <nav aria-label="Discover">
            <Links items={stories.slice(0, 2)} />
          </nav>
          <button
            ref={ref}
            id="pashan-search-trigger"
            onClick={() => setSearch(true)}
            aria-label="Search bracelets"
          >
            <Search strokeWidth={1.5} size={21} />
          </button>
          <button
            id="pashan-bag-trigger"
            aria-label={"Open bag, " + count + " items"}
            onClick={() => setOpen(true)}
          >
            <ShoppingBag strokeWidth={1.5} size={21} />
            {count > 0 && <b>{count}</b>}
          </button>
        </div>
      </header>
      <LuxurySearchOverlay
        open={search}
        onOpenChange={setSearch}
        returnFocusRef={ref}
      />
    </>
  );
}
export function SiteLayout({ children }: { children: ReactNode }) {
  const { locale, setLocale } = useI18n();
  return (
    <div className="ps-shell">
      <a href="#content" className="ps-skip">
        Skip to content
      </a>
      <Header />
      <main id="content">{children}</main>
      <footer className="ps-foot">
        <section>
          <div>
            <Link to="/" className="ps-footer-logo">
              Pashan
            </Link>
            <p>
              Wear your intention.
              <br />
              Haridwar, Uttarakhand, India.
            </p>
          </div>
          {[
            ["Shop", shop],
            ["Discover", stories],
            ["Help", help],
          ].map(([title, items]) => (
            <nav key={String(title)} aria-label={"Footer " + title}>
              <strong>{String(title)}</strong>
              <Links items={items as string[][]} />
            </nav>
          ))}
        </section>
        <div data-release={__PASHAN_RELEASE__}>
          <span>© {new Date().getFullYear()} Pashan</span>
          <label>
            Language{" "}
            <select
              aria-label="Language"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
            >
              {locales.map(([k, name]) => (
                <option key={k} value={k}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <span>Payments by Razorpay</span>
        </div>
      </footer>
      <CartDrawer />
    </div>
  );
}
