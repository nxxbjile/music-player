import { model, models, Schema, type InferSchemaType, Types } from "mongoose";

const PlaylistSongSchema = new Schema(
  {
    song: {
      type: Types.ObjectId,
      ref: "Song",
      required: true,
    },
    position: {
      type: Number,
      required: true,
      min: 0,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  },
);

const PlaylistSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: null,
    },
    coverUrl: {
      type: String,
      default: null,
    },
    coverPublicId: {
      type: String,
      default: null,
    },
    owner: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    songs: {
      type: [PlaylistSongSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

PlaylistSchema.index({ owner: 1 });

export type PlaylistDocument = InferSchemaType<typeof PlaylistSchema>;

export const Playlist = models.Playlist || model("Playlist", PlaylistSchema);
