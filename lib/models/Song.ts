import { model, models, Schema, type InferSchemaType, Types } from "mongoose";

const SongSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    durationSeconds: {
      type: Number,
      required: true,
      min: 0,
    },
    audioUrl: {
      type: String,
      required: true,
    },
    audioPublicId: {
      type: String,
      required: true,
    },
    coverUrl: {
      type: String,
      default: null,
    },
    coverPublicId: {
      type: String,
      default: null,
    },
    lyrics: {
      type: String,
      default: null,
    },
    genre: {
      type: String,
      default: null,
      trim: true,
    },
    releaseYear: {
      type: Number,
      default: null,
    },
    playCount: {
      type: Number,
      default: 0,
    },
    author: {
      type: Types.ObjectId,
      ref: "Author",
      default: null,
    },
    uploadedBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

SongSchema.index({ uploadedBy: 1 });
SongSchema.index({ author: 1 });
SongSchema.index({ genre: 1 });
SongSchema.index({ isPublic: 1, createdAt: -1 });
SongSchema.index({ title: "text" });

export type SongDocument = InferSchemaType<typeof SongSchema>;

export const Song = models.Song || model("Song", SongSchema);
