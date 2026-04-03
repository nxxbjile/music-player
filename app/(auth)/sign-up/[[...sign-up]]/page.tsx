import { SignUp } from "@clerk/nextjs";

import { AuthShell } from "@/components/auth/AuthShell";
import { clerkAppearance } from "@/lib/clerk-theme";

export default function SignUpPage() {
  return (
    <AuthShell
      eyebrow="Create account"
      title="Build your catalog, not just a queue."
      description="Create an account to upload music, curate playlists, and personalize the player with your own library."
    >
      <SignUp
        appearance={clerkAppearance}
        signInUrl="/sign-in"
        fallbackRedirectUrl="/library"
      />
    </AuthShell>
  );
}
