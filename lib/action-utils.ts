import { auth, currentUser } from "@clerk/nextjs/server";

import { User } from "@/lib/models/User";

export function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong.";
}

export async function fileToBuffer(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export function nullify<T>(value: T | "" | undefined | null) {
  return value === "" || value === undefined ? null : value;
}

export function parseBoolean(value: FormDataEntryValue | null, fallback = true) {
  if (value === null) {
    return fallback;
  }

  return value === "true" || value === "on" || value === "1";
}

export async function getCurrentDbUser() {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  return User.findOne({ clerkId: userId });
}

export async function getCurrentClerkProfile() {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  return currentUser();
}
