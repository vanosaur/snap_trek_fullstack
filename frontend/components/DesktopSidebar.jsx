"use client";

import Link from "next/link";
import { Home, Film, MessageCircle, User, Plus, Map, Compass, ArrowUpRight } from "lucide-react";
import Logo from "./Logo";

export default function DesktopSidebar({ active = "home", onCreateClick }) {
  const menu = [
    { key: "home", label: "Home", href: "/feed", icon: Home },
    { key: "reels", label: "Reels", href: "/reels", icon: Film },
    { key: "explore", label: "Explore", href: "/explore", icon: Compass },
    { key: "trips", label: "Trip Plans", href: "/trips", icon: Map },
    { key: "chat", label: "Chat", href: "/chat", icon: MessageCircle },
    { key: "profile", label: "Profile", href: "/profile", icon: User },
  ];

  return (
    <aside className="hidden md:flex flex-col justify-between h-screen w-full px-4 py-6 sticky top-0">
      <div className="glass-panel rounded-[2.5rem] p-6 h-full flex flex-col relative overflow-hidden">

        {/* Background Glow Blob */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-secondary/10 blur-[80px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-brand/20 blur-[80px] rounded-full pointer-events-none" />

        {/* Logo */}
        <div className="mb-12 px-2 relative z-10">
          <Link href="/" className="inline-flex items-center gap-4 group">
            <Logo className="w-12 h-12" />
            <div>
              <div className="text-primary text-2xl font-bold tracking-tight group-hover:text-secondary transition-all">SnapTrek</div>
              <div className="text-[10px] text-muted uppercase tracking-[0.2em] font-bold">Social App</div>
            </div>
          </Link>
        </div>

        {/* Menu */}
        <nav className="space-y-3 flex-1 relative z-10">
          {menu.map((m) => {
            const Icon = m.icon;
            const isActive = active === m.key;
            return (
              <Link key={m.key} href={m.href} className="block group">
                <div
                  className={`flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 cursor-pointer border
                  ${isActive
                    ? "bg-subtle border-default text-primary shadow-lg shadow-black/20 translate-x-1"
                    : "border-transparent text-muted hover:bg-subtle hover:text-primary"
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-colors ${isActive ? "text-secondary drop-shadow-[0_0_8px_rgba(45,212,191,0.5)]" : "group-hover:text-primary"}`} />
                  <span className={`font-semibold text-sm ${isActive ? "text-primary" : ""}`}>{m.label}</span>

                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 bg-brand rounded-full shadow-[0_0_8px_currentColor]" />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Create Button */}
        <div className="mt-6 relative z-10">
          <button
            onClick={onCreateClick}
            className="group flex w-full items-center gap-2.5 rounded-2xl border border-brand/30 bg-brand px-3.5 py-2.5 text-left text-brand-ink shadow-md shadow-brand/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-lg hover:shadow-brand/25 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
            aria-label="Create a post"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-brand-ink/10 bg-brand-ink/10 transition-transform duration-200 group-hover:rotate-3 group-hover:scale-105">
              <Plus className="h-[18px] w-[18px]" strokeWidth={2.5} />
            </div>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-extrabold leading-4">Create post</span>
              <span className="mt-0.5 block text-[10px] font-medium leading-3 text-brand-ink/70">Share a travel moment</span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 opacity-70 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
          </button>
        </div>
      </div>
    </aside>
  );
}
