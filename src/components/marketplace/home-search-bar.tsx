"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function HomeSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/marketplace");
      return;
    }
    router.push(`/marketplace?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search digital products"
      className="flex w-full min-w-0 flex-col gap-2.5 sm:flex-row sm:gap-3"
    >
      <div className="relative min-w-0 flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search software, AI tools, APIs..."
          aria-label="Search digital products"
          className="h-11 w-full pl-10 pr-3.5 text-sm"
        />
      </div>
      <Button
        type="submit"
        size="lg"
        className="h-11 w-full shrink-0 px-6 sm:w-auto"
      >
        <span>Search Marketplace</span>
        <ArrowRight className="size-4" />
      </Button>
    </form>
  );
}
