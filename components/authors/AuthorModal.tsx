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
  createAuthor,
  deleteAuthor,
  updateAuthor,
} from "@/app/actions/author.actions";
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
import { Textarea } from "@/components/ui/textarea";
import type { SerializedAuthor } from "@/lib/types";

const authorFormSchema = z.object({
  name: z.string().min(1, "Name is required."),
  bio: z.string().optional().nullable(),
});

type AuthorFormValues = z.infer<typeof authorFormSchema>;

type AuthorModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  author?: SerializedAuthor | null;
  onSuccess?: () => void;
};

export function AuthorModal({
  open,
  onOpenChange,
  author,
  onSuccess,
}: AuthorModalProps) {
  const router = useRouter();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    author?.avatarUrl ?? null,
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const form = useForm<AuthorFormValues>({
    resolver: zodResolver(authorFormSchema),
    defaultValues: {
      name: author?.name ?? "",
      bio: author?.bio ?? "",
    },
  });

  useEffect(() => {
    form.reset({
      name: author?.name ?? "",
      bio: author?.bio ?? "",
    });
    setAvatarPreview(author?.avatarUrl ?? null);
    setAvatarFile(null);
  }, [author, form, open]);

  async function onSubmit(values: AuthorFormValues) {
    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("bio", values.bio ?? "");
    if (avatarFile) {
      formData.append("avatarFile", avatarFile);
    }

    const result = author
      ? await updateAuthor(author.id, formData)
      : await createAuthor(formData);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success(author ? "Author updated." : "Author created.");
    onOpenChange(false);
    onSuccess?.();
    router.refresh();
  }

  async function handleDelete() {
    if (!author) return;

    const result = await deleteAuthor(author.id);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Author deleted.");
    onOpenChange(false);
    onSuccess?.();
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{author ? "Edit author" : "Create author"}</DialogTitle>
          <DialogDescription>
            Manage the artist profile used across your songs and playlists.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="space-y-2">
            <Label htmlFor="author-name">Name</Label>
            <Input id="author-name" {...form.register("name")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="author-bio">Bio</Label>
            <Textarea id="author-bio" rows={5} {...form.register("bio")} />
          </div>

          <div className="space-y-3">
            <Label htmlFor="author-avatar">Avatar</Label>
            <label
              htmlFor="author-avatar"
              className="flex cursor-pointer flex-col items-center justify-center rounded-[1.5rem] border border-dashed px-6 py-8 text-center"
            >
              <UploadCloud className="mb-3 h-5 w-5" />
              <p className="text-sm font-medium">Choose an avatar image</p>
            </label>
            <Input
              id="author-avatar"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                setAvatarFile(file);
                setAvatarPreview(file ? URL.createObjectURL(file) : author?.avatarUrl ?? null);
              }}
            />
            {avatarPreview ? (
              <div className="relative h-28 w-28 overflow-hidden rounded-3xl border">
                <Image src={avatarPreview} alt="Author avatar preview" fill className="object-cover" />
              </div>
            ) : null}
          </div>

          <DialogFooter>
            {author ? (
              <Button
                type="button"
                variant="destructive"
                onClick={() => void handleDelete()}
                disabled={(author.songCount ?? 0) > 0}
                title={
                  (author.songCount ?? 0) > 0
                    ? "Delete is disabled while songs still reference this author."
                    : "Delete author"
                }
              >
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
              ) : author ? (
                "Save changes"
              ) : (
                "Create author"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
