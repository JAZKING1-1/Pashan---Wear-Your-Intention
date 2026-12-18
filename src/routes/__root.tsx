import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { house } from "@/lib/discovery";
import { site } from "@/data/sankalp";
import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "../lib/cart";
import { I18nProvider, locales, type Locale } from "../lib/i18n";
import { readLocaleCookie } from "../lib/locale.functions";
import { ProductViewerProvider } from "../components/BraceletProductViewer";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Page not found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back
          home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    beforeLoad: async ({ location }) => {
      const requested =
        new URL(location.href, "http://localhost").searchParams.get("lang") ||
        (await readLocaleCookie());
      return {
        initialLocale: (locales.some(([id]) => id === requested)
          ? requested
          : "en") as Locale,
      };
    },
    head: ({ matches }) => {
      const path = matches[matches.length - 1]?.pathname || "/";
      const privatePath =
        /^\/(cart|checkout|track-order|search|rakhi)(\/|$)/.test(path);
      const managed =
        /^\/(products\/|collections|angel-number|journal|rituals|contact|privacy|$)/.test(
          path,
        );
      return {
        scripts: house,
        meta: [
          { charSet: "utf-8" },
          { name: "viewport", content: "width=device-width, initial-scale=1" },
          { title: "PASHAN — Luxury Natural Gemstone Bracelets" },
          {
            name: "description",
            content:
              "PASHAN is a luxury gemstone house creating handcrafted natural stone bracelets — wearable symbols of confidence, prosperity, focus and resilience.",
          },
          { name: "author", content: "Pashan" },
          {
            name: "robots",
            content: privatePath
              ? "noindex,follow"
              : "index,follow,max-image-preview:large",
          },
          { name: "theme-color", content: "#32170F" },
          { property: "og:title", content: "PASHAN — Wear Your Intention" },
          {
            property: "og:description",
            content:
              "Handcrafted natural gemstone bracelets. A luxury house of intention.",
          },
          { property: "og:type", content: "website" },
          { name: "twitter:card", content: "summary_large_image" },
          { property: "og:site_name", content: "Pashan" },
        ],
        links: [
          ...(!privatePath && !managed
            ? [{ rel: "canonical", href: site + path }]
            : []),
          { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
          { rel: "preconnect", href: "https://fonts.googleapis.com" },
          {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossOrigin: "anonymous",
          },
          {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=Inter:wght@300;400;500;600&family=Noto+Serif+Devanagari:wght@400;500;600&display=swap",
          },
          {
            rel: "stylesheet",
            href: appCss,
          },
        ],
      };
    },
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

function RootShell({ children }: { children: ReactNode }) {
  const { initialLocale } = Route.useRouteContext();
  return (
    <html lang={initialLocale} dir={initialLocale === "ar" ? "rtl" : "ltr"}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient, initialLocale } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider initialLocale={initialLocale}>
        <CartProvider>
          <ProductViewerProvider>
            {/* Required: nested routes render here. */}
            <Outlet />
          </ProductViewerProvider>
        </CartProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}
