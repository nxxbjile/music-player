import type { ReactNode } from "react";

type AuthShellProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-6 py-10">
      <div className="absolute inset-0 bg-hero-glow opacity-70" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.12),transparent_20%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.14),transparent_28%)]" />

      <div className="relative mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden lg:block">
          <div className="max-w-xl space-y-6">
            <p className="text-sm uppercase tracking-[0.28em] text-primary">{eyebrow}</p>
            <h1 className="font-[var(--font-heading)] text-6xl font-semibold leading-none text-foreground">
              {title}
            </h1>
            <p className="text-lg leading-8 text-muted-foreground">{description}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.75rem] border border-white/15 bg-card/70 p-5 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                  Upload
                </p>
                <p className="mt-3 text-xl font-semibold">Waveform preview + Cloudinary audio</p>
              </div>
              <div className="rounded-[1.75rem] border border-white/15 bg-card/70 p-5 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
                  Playback
                </p>
                <p className="mt-3 text-xl font-semibold">Persistent queue, lyrics sync, playlists</p>
              </div>
            </div>
          </div>
        </section>

        <section className="surface border-white/20 p-2">
          <div className="rounded-[2rem] border border-white/10 bg-background/80 p-4 backdrop-blur-xl sm:p-6">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
