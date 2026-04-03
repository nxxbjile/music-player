"use client";

import Image from "next/image";
import { useState } from "react";

import { AuthorModal } from "@/components/authors/AuthorModal";
import { SongGrid } from "@/components/songs/SongGrid";
import { Button } from "@/components/ui/button";
import type { SerializedAuthor } from "@/lib/types";

export function AuthorDetailClient({
  author,
  canManage,
}: {
  author: SerializedAuthor;
  canManage: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="page-shell">
      <section className="surface grid gap-6 p-6 lg:grid-cols-[220px_1fr]">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-secondary">
          {author.avatarUrl ? (
            <Image src={author.avatarUrl} alt={author.name} fill className="object-cover" />
          ) : null}
        </div>
        <div className="flex flex-col justify-between gap-6">
          <div>
            <h1 className="font-[var(--font-heading)] text-4xl font-semibold">{author.name}</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">
              {author.bio || "No bio added for this author yet."}
            </p>
          </div>
          {canManage ? (
            <div>
              <Button type="button" onClick={() => setOpen(true)}>
                Edit author
              </Button>
            </div>
          ) : null}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="section-title">Songs</h2>
          <p className="text-sm text-muted-foreground">
            Tracks currently attributed to this author.
          </p>
        </div>
        <SongGrid songs={author.songs ?? []} />
      </section>

      <AuthorModal open={open} onOpenChange={setOpen} author={author} />
    </div>
  );
}
