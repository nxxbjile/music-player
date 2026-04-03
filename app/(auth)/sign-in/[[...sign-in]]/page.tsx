import { SignIn } from "@clerk/nextjs";

import { AuthShell } from "@/components/auth/AuthShell";
import { clerkAppearance } from "@/lib/clerk-theme";

export default function SignInPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Step into your listening room."
      description="Sign in to upload tracks, manage authors and playlists, and keep your queue moving across the app."
    >
      <SignIn
        appearance={clerkAppearance}
        signUpUrl="/sign-up"
        fallbackRedirectUrl="/library"
      />
    </AuthShell>
  );
}
