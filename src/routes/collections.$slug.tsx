import { createFileRoute, redirect, notFound } from "@tanstack/react-router";
import { getCollection } from "@/data/products";
export const Route = createFileRoute("/collections/$slug")({
  beforeLoad: ({ params }) => {
    if (!getCollection(params.slug)) throw notFound();
    throw redirect({
      to: "/products/$slug",
      params,
      statusCode: 301,
      replace: true,
    });
  },
});
