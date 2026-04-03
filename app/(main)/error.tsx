"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="page-shell">
      <div className="surface flex flex-col items-start gap-4 p-8">
        <div>
          <h2 className="section-title">Something broke</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The page failed while loading data or rendering an interactive component.
          </p>
        </div>
        <Button type="button" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
