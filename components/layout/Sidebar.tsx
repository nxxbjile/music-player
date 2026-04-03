"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Library,
  LayoutDashboard,
  ListMusic,
  Menu,
  Mic2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store";

const links = [
  { href: "/library", label: "Library", caption: "Browse songs", icon: Library },
  { href: "/playlists", label: "Playlists", caption: "Build sets", icon: ListMusic },
  { href: "/authors", label: "Authors", caption: "Manage artists", icon: Mic2 },
  {
    href: "/dashboard",
    label: "Dashboard",
    caption: "Upload + control",
    icon: LayoutDashboard,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const sidebarOpen = useUIStore((state) => state.sidebarOpen);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);

  return (
    <aside
      className={cn(
        "glass sticky top-4 hidden h-[calc(100vh-2rem)] shrink-0 rounded-[2rem] border-white/20 p-3 transition-[width] duration-300 lg:block",
        sidebarOpen ? "w-[19rem]" : "w-[5.75rem]",
      )}
    >
      <div className="flex h-full flex-col gap-3">
        <div className="flex items-center gap-3 rounded-[1.5rem] px-2 py-2">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.25rem] bg-primary text-sm font-semibold text-primary-foreground shadow-glow">
            PR
          </div>
          <div
            className={cn(
              "min-w-0 overflow-hidden transition-[max-width,opacity,transform] duration-300",
              sidebarOpen
                ? "max-w-[12rem] translate-x-0 opacity-100"
                : "max-w-0 -translate-x-2 opacity-0",
            )}
          >
            <p className="font-[var(--font-heading)] text-xl font-semibold leading-none">
              PulseRoom
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Music workspace</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="ml-auto shrink-0"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

        <nav className="flex flex-1 flex-col gap-2 pt-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "group relative grid min-h-[4.25rem] items-center rounded-[1.5rem] transition-all duration-300",
                  sidebarOpen
                    ? "grid-cols-[3.25rem_minmax(0,1fr)] px-2"
                    : "grid-cols-[1fr] justify-items-center px-0",
                  active
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "text-muted-foreground hover:bg-white/10 hover:text-foreground",
                )}
              >
                <div
                  className={cn(
                    "mx-auto flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.15rem] transition",
                    active
                      ? "bg-white/12 text-primary-foreground"
                      : "bg-black/5 text-current group-hover:bg-white/10",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div
                  className={cn(
                    "min-w-0 overflow-hidden transition-[max-width,opacity,transform] duration-300",
                    sidebarOpen
                      ? "max-w-[12rem] translate-x-0 opacity-100"
                      : "max-w-0 -translate-x-2 opacity-0",
                  )}
                >
                  <p className="truncate text-sm font-medium">{link.label}</p>
                  <p
                    className={cn(
                      "truncate text-xs",
                      active ? "text-primary-foreground/75" : "text-muted-foreground",
                    )}
                  >
                    {link.caption}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>

        <div
          className={cn(
            "rounded-[1.5rem] border border-white/15 bg-black/10 p-4 transition-[max-height,opacity,transform,padding] duration-300",
            sidebarOpen
              ? "max-h-36 translate-y-0 opacity-100"
              : "max-h-0 translate-y-3 overflow-hidden border-transparent px-0 py-0 opacity-0",
          )}
        >
          <p className="text-sm font-medium text-foreground">Persistent playback</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Queue a song here, switch pages, and keep the player running without resets.
          </p>
        </div>
      </div>
    </aside>
  );
}
