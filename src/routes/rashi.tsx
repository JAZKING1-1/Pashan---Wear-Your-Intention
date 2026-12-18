import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { RashiExperience } from "@/components/rakhi/RashiExperience";
import { pageHead } from "@/lib/discovery";
import { findRashi } from "@/data/rashi-catalogue";
export const Route = createFileRoute("/rashi")({
  validateSearch: (search: Record<string, unknown>): { sign?: string } => ({
    sign:
      typeof search.sign === "string" && findRashi(search.sign)
        ? search.sign
        : undefined,
  }),
  head: () =>
    pageHead(
      "/rashi",
      "Choose a Bracelet by Rashi or Birth Number | Pashan",
      "Pick a known Rashi or use your birth day to find your Mulank. Browse Pashan gemstone bracelets and twelve woven zodiac Rakhis from Haridwar.",
    ),
  component: RashiPage,
});
function RashiPage() {
  const { sign } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SiteLayout>
      <RashiExperience
        sign={sign}
        onSignChange={(next) => {
          void navigate({
            search: { sign: next },
            resetScroll: false,
            replace: true,
          });
        }}
      />
    </SiteLayout>
  );
}
