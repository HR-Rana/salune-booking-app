"use client";

import { useSearchParams } from "next/navigation";
import ServicesBrowser from "./services-browser";

export default function ServicesBrowserLoader() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "All Categories";

  return (
    <ServicesBrowser
      key={`${query}|${category}`}
      initialQuery={query}
      initialCategory={category}
    />
  );
}
