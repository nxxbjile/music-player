import { model, models, Schema, type InferSchemaType, Types } from "mongoose";

const PlayHistorySchema = new Schema({
  user: {
    type: Types.ObjectId,
    ref: "User",
    required: true,
  },
  song: {
    type: Types.ObjectId,
    ref: "Song",
    required: true,
  },
  playedAt: {
    type: Date,
    default: Date.now,
  },
});

PlayHistorySchema.index({ user: 1, playedAt: -1 });

export type PlayHistoryDocument = InferSchemaType<typeof PlayHistorySchema>;

export const PlayHistory =
  models.PlayHistory || model("PlayHistory", PlayHistorySchema);
