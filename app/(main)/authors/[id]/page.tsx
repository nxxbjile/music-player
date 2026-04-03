import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";

import { getAuthorById } from "@/app/actions/author.actions";
import { AuthorDetailClient } from "@/components/authors/AuthorDetailClient";

export default async function AuthorDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [{ userId }, authorResult] = await Promise.all([
    auth(),
    getAuthorById(params.id),
  ]);

  if (!authorResult.data) {
    notFound();
  }

  const createdBy =
    typeof authorResult.data.createdBy === "object" && authorResult.data.createdBy
      ? authorResult.data.createdBy.clerkId
      : null;

  return (
    <AuthorDetailClient
      author={authorResult.data}
      canManage={Boolean(userId && createdBy === userId)}
    />
  );
}
