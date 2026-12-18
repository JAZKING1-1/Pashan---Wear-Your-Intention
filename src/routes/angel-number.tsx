import { createFileRoute, redirect } from "@tanstack/react-router";

// Keep previously shared links working.
export const Route = createFileRoute("/angel-number")({
  beforeLoad() {
    throw redirect({ to: "/rashi", statusCode: 301, replace: true });
  },
});
