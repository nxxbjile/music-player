"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useRouter } from "next/navigation";

import { uploadSong } from "@/app/actions/song.actions";
import { AuthorModal } from "@/components/authors/AuthorModal";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { SerializedAuthor } from "@/lib/types";

const WaveformPreview = dynamic(
  () => import("@/components/songs/WaveformPreview").then((mod) => mod.WaveformPreview),
  { ssr: false },
);

const uploadFormSchema = z.object({
  title: z.string().min(1, "Title is required."),
  authorId: z.string().optional().nullable(),
  genre: z.string().optional().nullable(),
  releaseYear: z.string().optional().nullable(),
  lyrics: z.string().optional().nullable(),
  isPublic: z.boolean().default(true),
  audioUrl: z.string().min(1, "Upload audio first."),
  audioPublicId: z.string().min(1),
  durationSeconds: z.number().min(0),
  coverUrl: z.string().optional().nullable(),
  coverPublicId: z.string().optional().nullable(),
});

type UploadFormValues = z.infer<typeof uploadFormSchema>;

const genres = [
  "Pop",
  "Hip-Hop",
  "Rock",
  "Ambient",
  "EDM",
  "Classical",
  "Jazz",
  "Lo-fi",
];

function getAudioDuration(file: File) {
  return new Promise<number>((resolve, reject) => {
    const previewUrl = URL.createObjectURL(file);
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.src = previewUrl;

    audio.onloadedmetadata = () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      URL.revokeObjectURL(previewUrl);
      resolve(duration);
    };

    audio.onerror = () => {
      URL.revokeObjectURL(previewUrl);
      reject(new Error("Failed to read audio metadata."));
    };
  });
}

export function UploadForm({ authors }: { authors: SerializedAuthor[] }) {
  const router = useRouter();
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [authorPickerOpen, setAuthorPickerOpen] = useState(false);
  const [authorModalOpen, setAuthorModalOpen] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadFormSchema),
    defaultValues: {
      title: "",
      authorId: null,
      genre: "",
      releaseYear: "",
      lyrics: "",
      isPublic: true,
      audioUrl: "",
      audioPublicId: "",
      durationSeconds: 0,
      coverUrl: "",
      coverPublicId: "",
    },
  });

  const selectedAuthor = useMemo(
    () => authors.find((author) => author.id === form.watch("authorId")),
    [authors, form],
  );

  async function handleAudioSelect(file: File | null) {
    if (!file) {
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error("Audio file must be 100MB or less.");
      return;
    }

    setAudioFile(file);
    if (!form.getValues("title")) {
      form.setValue("title", file.name.replace(/\.[^/.]+$/, ""));
    }

    try {
      setUploadingAudio(true);
      const body = new FormData();
      body.append("file", file);

      const [detectedDuration, response] = await Promise.all([
        getAudioDuration(file).catch(() => 0),
        fetch("/api/upload/audio", {
          method: "POST",
          body,
        }),
      ]);
      const payload = await response.json();

      if (!response.ok || payload.error) {
        throw new Error(payload.error ?? "Audio upload failed.");
      }

      form.setValue("audioUrl", payload.data.url, { shouldValidate: true });
      form.setValue("audioPublicId", payload.data.publicId);
      form.setValue(
        "durationSeconds",
        Math.round(detectedDuration || Number(payload.data.duration ?? 0)),
      );
      toast.success("Audio uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Audio upload failed.");
    } finally {
      setUploadingAudio(false);
    }
  }

  async function handleCoverSelect(file: File | null) {
    if (!file) {
      return;
    }

    const preview = URL.createObjectURL(file);
    setCoverPreview(preview);
    setUploadingCover(true);

    const body = new FormData();
    body.append("file", file);
    body.append("folder", "covers");

    try {
      const response = await fetch("/api/upload/image", {
        method: "POST",
        body,
      });
      const payload = await response.json();

      if (!response.ok || payload.error) {
        throw new Error(payload.error ?? "Image upload failed.");
      }

      form.setValue("coverUrl", payload.data.url);
      form.setValue("coverPublicId", payload.data.publicId);
      toast.success("Cover uploaded.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cover upload failed.");
    } finally {
      setUploadingCover(false);
    }
  }

  async function onSubmit(values: UploadFormValues) {
    const formData = new FormData();

    Object.entries(values).forEach(([key, value]) => {
      if (value === null || value === undefined) {
        return;
      }

      formData.append(key, String(value));
    });

    const result = await uploadSong(formData);

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Song saved.");
    form.reset();
    setAudioFile(null);
    setCoverPreview(null);
    router.refresh();
  }

  return (
    <div className="surface p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold">Upload new song</h3>
          <p className="text-sm text-muted-foreground">
            Audio uploads immediately, metadata saves on submit.
          </p>
        </div>
      </div>

      <form className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]" onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="audioFile">Audio file</Label>
            <label
              htmlFor="audioFile"
              className="flex cursor-pointer flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-primary/30 bg-primary/5 px-6 py-10 text-center"
            >
              {uploadingAudio ? (
                <Loader2 className="mb-3 h-6 w-6 animate-spin" />
              ) : (
                <UploadCloud className="mb-3 h-6 w-6" />
              )}
              <p className="font-medium">Drop or choose an audio file</p>
              <p className="text-sm text-muted-foreground">Accepts audio/* up to 100MB</p>
            </label>
            <Input
              id="audioFile"
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(event) => void handleAudioSelect(event.target.files?.[0] ?? null)}
            />
            <WaveformPreview file={audioFile} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" {...form.register("title")} />
            </div>

            <div className="space-y-2">
              <Label>Author</Label>
              <Popover open={authorPickerOpen} onOpenChange={setAuthorPickerOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" className="w-full justify-between">
                    {selectedAuthor?.name ?? "Select author"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[320px] p-0">
                  <Command>
                    <CommandInput placeholder="Search authors..." />
                    <CommandList>
                      <CommandEmpty>No author found.</CommandEmpty>
                      <CommandGroup>
                        {authors.map((author) => (
                          <CommandItem
                            key={author.id}
                            value={author.name}
                            onSelect={() => {
                              form.setValue("authorId", author.id);
                              setAuthorPickerOpen(false);
                            }}
                          >
                            {author.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                  <div className="border-t p-2">
                    <Button
                      type="button"
                      variant="ghost"
                      className="w-full justify-start"
                      onClick={() => {
                        setAuthorPickerOpen(false);
                        setAuthorModalOpen(true);
                      }}
                    >
                      + New author
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="genre">Genre</Label>
              <Input id="genre" list="genre-options" {...form.register("genre")} />
              <datalist id="genre-options">
                {genres.map((genre) => (
                  <option key={genre} value={genre} />
                ))}
              </datalist>
            </div>

            <div className="space-y-2">
              <Label htmlFor="releaseYear">Release year</Label>
              <Input id="releaseYear" type="number" {...form.register("releaseYear")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Lyrics</Label>
            <Tabs defaultValue="plain">
              <TabsList>
                <TabsTrigger value="plain">Plain text</TabsTrigger>
                <TabsTrigger value="lrc">LRC format</TabsTrigger>
              </TabsList>
              <TabsContent value="plain">
                <Textarea rows={10} {...form.register("lyrics")} />
              </TabsContent>
              <TabsContent value="lrc">
                <Textarea
                  rows={10}
                  placeholder="[00:12.50] First line"
                  {...form.register("lyrics")}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="coverFile">Cover art</Label>
            <label
              htmlFor="coverFile"
              className="flex cursor-pointer flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-border bg-background/40 px-6 py-10 text-center"
            >
              {uploadingCover ? (
                <Loader2 className="mb-3 h-6 w-6 animate-spin" />
              ) : (
                <ImagePlus className="mb-3 h-6 w-6" />
              )}
              <p className="font-medium">Upload a cover image</p>
              <p className="text-sm text-muted-foreground">Used in cards and the player</p>
            </label>
            <Input
              id="coverFile"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void handleCoverSelect(event.target.files?.[0] ?? null)}
            />
            {coverPreview || form.watch("coverUrl") ? (
              <div className="relative aspect-square overflow-hidden rounded-[1.75rem] border">
                <Image
                  src={coverPreview ?? form.watch("coverUrl") ?? ""}
                  alt="Cover preview"
                  fill
                  className="object-cover"
                />
              </div>
            ) : null}
          </div>

          <div className="rounded-[1.75rem] border bg-background/40 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">Visibility</p>
                <p className="text-sm text-muted-foreground">
                  Public songs appear in the shared library.
                </p>
              </div>
              <Switch
                checked={form.watch("isPublic")}
                onCheckedChange={(checked) => form.setValue("isPublic", checked)}
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={form.formState.isSubmitting || uploadingAudio || !form.watch("audioUrl")}
          >
            {form.formState.isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save song"
            )}
          </Button>
        </div>
      </form>

      <AuthorModal
        open={authorModalOpen}
        onOpenChange={setAuthorModalOpen}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}
