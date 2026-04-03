import { model, models, Schema, type InferSchemaType, Types } from "mongoose";

const AuthorSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    bio: {
      type: String,
      default: null,
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    avatarPublicId: {
      type: String,
      default: null,
    },
    createdBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export type AuthorDocument = InferSchemaType<typeof AuthorSchema>;

export const Author = models.Author || model("Author", AuthorSchema);
