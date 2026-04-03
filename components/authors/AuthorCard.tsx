"use client";

import Image from "next/image";
import Link from "next/link";
import { Mic2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { SerializedAuthor } from "@/lib/types";

export function AuthorCard({ author }: { author: SerializedAuthor }) {
  return (
    <Link href={`/authors/${author.id}`}>
      <Card className="overflow-hidden transition hover:-translate-y-1 hover:shadow-glow">
        <div className="relative aspect-square overflow-hidden rounded-t-[1.75rem] bg-secondary">
          {author.avatarUrl ? (
            <Image src={author.avatarUrl} alt={author.name} fill className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Mic2 className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
        </div>
        <CardContent className="space-y-2 p-5">
          <p className="text-lg font-semibold">{author.name}</p>
          {author.bio ? (
            <p className="line-clamp-2 text-sm text-muted-foreground">{author.bio}</p>
          ) : (
            <p className="text-sm text-muted-foreground">No bio added yet.</p>
          )}
          <Badge>{author.songCount ?? 0} songs</Badge>
        </CardContent>
      </Card>
    </Link>
  );
}
