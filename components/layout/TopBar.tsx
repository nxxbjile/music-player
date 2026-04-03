"use client";

import { useEffect, useState } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Input } from "@/components/ui/input";

export function TopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isSignedIn } = useUser();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  useEffect(() => {
    setSearch(searchParams.get("search") ?? "");
  }, [searchParams]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());

    if (search.trim()) {
      params.set("search", search.trim());
    } else {
      params.delete("search");
    }

    router.push(`/library?${params.toString()}`);
  }

  return (
    <div className="glass sticky top-4 z-20 flex items-center gap-3 rounded-[2rem] border-white/20 px-4 py-3">
      <form className="relative flex-1" onSubmit={handleSubmit}>
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search songs, genres, or jump back to the library"
          className="border-white/10 bg-white/60 pl-10 dark:bg-black/20"
        />
      </form>

      <ThemeToggle />
      {isSignedIn ? (
        <UserButton afterSignOutUrl="/library" />
      ) : (
        <a
          href={`/sign-in?redirect_url=${encodeURIComponent(pathname)}`}
          className="rounded-2xl border px-4 py-2 text-sm font-medium"
        >
          Sign in
        </a>
      )}
    </div>
  );
}
