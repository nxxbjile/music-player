"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Trash2, UploadCloud } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import {
  createPlaylist,
  deletePlaylist,
  updatePlaylist,
} from "@/app/actions/playlist.actions";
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
import type { SerializedPlaylist } from "@/lib/types";

const playlistFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  description: z.string().optional().nullable(),
  isPublic: z.boolean().default(true),
});

type PlaylistFormValues = z.infer<typeof playlistFormSchema>;

type PlaylistModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playlist?: SerializedPlaylist | null;
  onSuccess?: () => void;
};

export function PlaylistModal({
  open,
  onOpenChange,
  playlist,
  onSuccess,
}: PlaylistModalProps) {
  const router = useRouter();
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    playlist?.coverUrl ?? null,
  );
  const form = useForm<PlaylistFormValues>({
    resolver: zodResolver(playlistFormSchema),
    defaultValues: {
      name: playlist?.name ?? "",
      description: playlist?.description ?? "",
      isPublic: playlist?.isPublic ?? true,
    },
  });

  useEffect(() => {
    form.reset({
      name: playlist?.name ?? "",
      description: playlist?.description ?? "",
      isPublic: playlist?.isPublic ?? true,
    });
    setCoverPreview(playlist?.coverUrl ?? null);
    setCoverFile(null);
  }, [playlist, form, open]);

  async function onSubmit(values: PlaylistFormValues) {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("description", values.description ?? "");
    formData.append("isPublic", String(values.isPublic));
    if (coverFile) {
      formData.append("coverFile", coverFile);
    }

    const result = playlist
      ? await updatePlaylist(playlist.id, formData)
      : await createPlaylist(formData);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(playlist ? "Playlist updated." : "Playlist created.");
    onOpenChange(false);
    onSuccess?.();
    router.refresh();
  }

  async function handleDelete() {
    if (!playlist) return;

    const result = await deletePlaylist(playlist.id);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Playlist deleted.");
    onOpenChange(false);
    onSuccess?.();
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{playlist ? "Edit playlist" : "Create playlist"}</DialogTitle>
          <DialogDescription>
            Create a reusable queue for your library or a private set for yourself.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="playlist-name">Name</Label>
            <Input id="playlist-name" {...form.register("name")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="playlist-description">Description</Label>
            <Textarea id="playlist-description" rows={4} {...form.register("description")} />
          </div>
          <div className="space-y-3">
            <Label htmlFor="playlist-cover">Cover image</Label>
            <label
              htmlFor="playlist-cover"
              className="flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border border-dashed px-6 py-8 text-center"
            >
              <UploadCloud className="mb-3 h-5 w-5" />
              <p className="text-sm font-medium">Choose a playlist cover</p>
            </label>
            <Input
              id="playlist-cover"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setCoverFile(file);
                setCoverPreview(file ? URL.createObjectURL(file) : playlist?.coverUrl ?? null);
              }}
            />
            {coverPreview ? (
              <div className="relative aspect-square w-32 overflow-hidden rounded-3xl border">
                <Image src={coverPreview} alt="Playlist cover preview" fill className="object-cover" />
              </div>
            ) : null}
          </div>
          <div className="flex items-center justify-between rounded-[1.5rem] border p-4">
            <div>
              <p className="font-medium">Visibility</p>
              <p className="text-sm text-muted-foreground">Public playlists show up for everyone.</p>
            </div>
            <Switch
              checked={form.watch("isPublic")}
              onCheckedChange={(checked) => form.setValue("isPublic", checked)}
            />
          </div>
          <DialogFooter>
            {playlist ? (
              <Button type="button" variant="destructive" onClick={() => void handleDelete()}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            ) : null}
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : playlist ? (
                "Save changes"
              ) : (
                "Create playlist"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
