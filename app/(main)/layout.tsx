import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { FullscreenPlayer } from "@/components/player/FullscreenPlayer";
import { MiniPlayer } from "@/components/player/MiniPlayer";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-4 px-3 py-4">
        <Sidebar />
        <div className="flex min-h-[calc(100vh-2rem)] flex-1 flex-col gap-4">
          <TopBar />
          <main className="flex-1 pb-32">{children}</main>
        </div>
      </div>
      <MiniPlayer />
      <FullscreenPlayer />
    </>
  );
}
