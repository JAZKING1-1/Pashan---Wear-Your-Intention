import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { BraceletFinder } from "@/components/BraceletFinder";

export const Route = createFileRoute("/find-your-bracelet")({
  component: FindPage,
  head: () => ({
    meta: [
      { title: "Find your bracelet · PASHAN" },
      {
        name: "description",
        content:
          "Compare Pashan gemstone bracelets with a short quiz about your intention, favourite colours and wearing style.",
      },
    ],
  }),
});

function FindPage() {
  return (
    <SiteLayout>
      <BraceletFinder />
    </SiteLayout>
  );
}
