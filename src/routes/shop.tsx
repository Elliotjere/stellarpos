import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/shop")({
  beforeLoad: () => { throw redirect({ to: "/pos-hardware", search: { q: "", category: "all", sort: "featured" }, statusCode: 301 }); },
});