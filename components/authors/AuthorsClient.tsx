"use client";

import { useState } from "react";

import { AuthorCard } from "@/components/authors/AuthorCard";
import { AuthorModal } from "@/components/authors/AuthorModal";
import { Button } from "@/components/ui/button";
import type { SerializedAuthor } from "@/lib/types";

export function AuthorsClient({
  authors,
  canCreate,
}: {
  authors: SerializedAuthor[];
  canCreate: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="page-shell">
      <section className="flex items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Authors</h1>
          <p className="text-sm text-muted-foreground">
            Artist profiles that power song attribution across the app.
          </p>
        </div>
        {canCreate ? (
          <Button type="button" onClick={() => setOpen(true)}>
            New author
          </Button>
        ) : null}
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {authors.map((author) => (
          <AuthorCard key={author.id} author={author} />
        ))}
      </section>

      <AuthorModal open={open} onOpenChange={setOpen} />
    </div>
  );
}
