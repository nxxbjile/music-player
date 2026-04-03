import { auth } from "@clerk/nextjs/server";

import { getAuthors } from "@/app/actions/author.actions";
import { AuthorsClient } from "@/components/authors/AuthorsClient";

export default async function AuthorsPage() {
  const [{ userId }, authorsResult] = await Promise.all([auth(), getAuthors()]);

  return (
    <AuthorsClient authors={authorsResult.data ?? []} canCreate={Boolean(userId)} />
  );
}
