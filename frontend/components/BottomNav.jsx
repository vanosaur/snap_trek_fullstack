"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, Film, Plus, User, MessageCircle, Map, Compass } from "lucide-react";

export default function BottomNav({ wide = false }) {
  const pathname = usePathname();

  const tabs = [
    { label: "Home", icon: Home, href: "/feed" },
    { label: "Reels", icon: Film, href: "/reels" },
    { label: "Trips", icon: Map, href: "/trips" },

    // ⭐ CENTER CREATE BUTTON ⭐
    { label: "Create", icon: Plus, href: "/upload", isCreate: true },

    { label: "Explore", icon: Compass, href: "/explore" },
    { label: "Chat", icon: MessageCircle, href: "/chat" },
    { label: "Profile", icon: User, href: "/profile" },
  ];

  return (
    <nav className={`fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)] ${wide ? "xl:hidden" : "lg:hidden"}`}>
      <div className="absolute inset-0 bg-canvas/90 backdrop-blur-2xl border-t border-default shadow-[0_-10px_40px_rgba(0,0,0,0.5)]"></div>

      <div className="relative mx-auto max-w-full px-1 sm:px-2">
        <div className="grid min-h-16 grid-cols-7 items-center">

          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = pathname === t.href;

            // ⭐ SPECIAL STYLING FOR BIG CENTER CREATE BUTTON
            if (t.isCreate) {
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  aria-label={t.label}
                  className="group relative -mt-2 flex min-w-0 items-center justify-center"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand text-brand-ink shadow-lg sm:h-11 sm:w-11">
                    <Icon className="h-5 w-5 text-brand-ink sm:h-6 sm:w-6" />
                  </div>
                </Link>
              );
            }

            // ⭐ Normal Tabs (Home, Reels, Chat, Profile)
            return (
              <Link key={t.href} href={t.href} aria-label={t.label} aria-current={isActive ? "page" : undefined} className="group relative flex min-w-0 flex-col items-center justify-center py-1.5">
                {isActive && (
                  <div className="absolute top-0 w-8 h-1 story-ring rounded-b-full shadow-[0_0_15px_rgba(20,184,166,0.7)] animate-in fade-in duration-300" />
                )}

                <div className={`p-1.5 sm:p-2 rounded-xl transition-all duration-300 ${
                  isActive ? "bg-subtle text-secondary" : "text-muted group-hover:text-muted"
                }`}>
                  <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${
                    isActive ? "scale-105" : "group-hover:scale-105"
                  } transition-transform`} />
                </div>

                <span className={`max-[359px]:hidden max-w-full truncate px-0.5 text-[9px] sm:text-[10px] font-bold mt-0.5 transition-colors ${
                  isActive ? "text-primary" : "text-muted group-hover:text-muted"
                  }`}>
                  {t.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
