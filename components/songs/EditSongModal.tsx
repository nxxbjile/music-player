"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { updateSong } from "@/app/actions/song.actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { SerializedAuthor, SerializedSong } from "@/lib/types";

const editSongSchema = z.object({
  title: z.string().min(1, "Title is required."),
  genre: z.string().optional().nullable(),
  releaseYear: z.string().optional().nullable(),
  lyrics: z.string().optional().nullable(),
  authorId: z.string().optional().nullable(),
  isPublic: z.boolean(),
});

type EditSongValues = z.infer<typeof editSongSchema>;

type EditSongModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  song: SerializedSong | null;
  authors: SerializedAuthor[];
};

export function EditSongModal({
  open,
  onOpenChange,
  song,
  authors,
}: EditSongModalProps) {
  const router = useRouter();
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(song?.coverUrl ?? null);

  const form = useForm<EditSongValues>({
    resolver: zodResolver(editSongSchema),
    defaultValues: {
      title: song?.title ?? "",
      genre: song?.genre ?? "",
      releaseYear: song?.releaseYear ? String(song.releaseYear) : "",
      lyrics: song?.lyrics ?? "",
      authorId:
        typeof song?.author === "object" && song.author ? song.author.id : "",
      isPublic: song?.isPublic ?? true,
    },
  });

  useEffect(() => {
    form.reset({
      title: song?.title ?? "",
      genre: song?.genre ?? "",
      releaseYear: song?.releaseYear ? String(song.releaseYear) : "",
      lyrics: song?.lyrics ?? "",
      authorId:
        typeof song?.author === "object" && song.author ? song.author.id : "",
      isPublic: song?.isPublic ?? true,
    });
    setCoverPreview(song?.coverUrl ?? null);
    setCoverFile(null);
  }, [form, song, open]);

  async function onSubmit(values: EditSongValues) {
    if (!song) return;

    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("genre", values.genre ?? "");
    formData.append("releaseYear", values.releaseYear ?? "");
    formData.append("lyrics", values.lyrics ?? "");
    formData.append("authorId", values.authorId ?? "");
    formData.append("isPublic", String(values.isPublic));

    if (coverFile) {
      formData.append("coverFile", coverFile);
    }

    const result = await updateSong(song.id, formData);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Song updated.");
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit song</DialogTitle>
          <DialogDescription>
            Update metadata, lyrics, cover art, and visibility.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="edit-song-title">Title</Label>
            <Input id="edit-song-title" {...form.register("title")} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="edit-song-author">Author</Label>
              <select
                id="edit-song-author"
                className="h-11 w-full rounded-2xl border border-input bg-background/60 px-4 text-sm"
                value={form.watch("authorId") ?? ""}
                onChange={(event) => form.setValue("authorId", event.target.value)}
              >
                <option value="">Independent</option>
                {authors.map((author) => (
                  <option key={author.id} value={author.id}>
                    {author.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-song-genre">Genre</Label>
              <Input id="edit-song-genre" {...form.register("genre")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-song-year">Release year</Label>
            <Input id="edit-song-year" type="number" {...form.register("releaseYear")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-song-lyrics">Lyrics</Label>
            <Textarea id="edit-song-lyrics" rows={6} {...form.register("lyrics")} />
          </div>

          <div className="space-y-3">
            <Label htmlFor="edit-song-cover">Replace cover</Label>
            <label
              htmlFor="edit-song-cover"
              className="flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border border-dashed px-6 py-8 text-center"
            >
              <UploadCloud className="mb-3 h-5 w-5" />
              <p className="text-sm font-medium">Choose a new cover image</p>
            </label>
            <Input
              id="edit-song-cover"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setCoverFile(file);
                setCoverPreview(file ? URL.createObjectURL(file) : song?.coverUrl ?? null);
              }}
            />
            {coverPreview ? (
              <div className="relative aspect-square w-32 overflow-hidden rounded-3xl border">
                <Image src={coverPreview} alt="Cover preview" fill className="object-cover" />
              </div>
            ) : null}
          </div>

          <div className="flex items-center justify-between rounded-[1.5rem] border p-4">
            <div>
              <p className="font-medium">Public visibility</p>
              <p className="text-sm text-muted-foreground">
                Private songs stay visible only to you.
              </p>
            </div>
            <Switch
              checked={form.watch("isPublic")}
              onCheckedChange={(checked) => form.setValue("isPublic", checked)}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
