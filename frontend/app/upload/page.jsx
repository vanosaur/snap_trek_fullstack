"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, Clock3, Film, ImagePlus, MapPin, Sparkles } from "lucide-react";

const creationTypes = [
  {
    href: "/upload/story",
    eyebrow: "A moment, for today",
    title: "Story",
    description: "Share a quick travel moment with your followers.",
    icon: Camera,
    detail: "Disappears after 24 hours",
    style: "from-brand/20 via-brand/5 to-transparent",
    iconStyle: "bg-brand/10 text-brand",
  },
  {
    href: "/upload/post",
    eyebrow: "Keep it in your journal",
    title: "Photo post",
    description: "Add a photo, a caption, and the place behind it.",
    icon: ImagePlus,
    detail: "A lasting travel memory",
    style: "from-secondary/20 via-secondary/5 to-transparent",
    iconStyle: "bg-secondary/10 text-secondary",
  },
  {
    href: "/upload/reel",
    eyebrow: "Bring the trip to life",
    title: "Travel reel",
    description: "Share video and make it easier for others to follow your route.",
    icon: Film,
    detail: "Video, itinerary & stay details",
    style: "from-brand/15 via-secondary/10 to-transparent",
    iconStyle: "bg-brand/10 text-brand",
  },
];

export default function UploadOptions() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-canvas px-4 py-8 text-primary sm:px-8 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-36 top-20 h-80 w-80 rounded-full bg-brand/10 blur-[110px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-secondary/10 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-6xl">
        <header className="mb-10 flex items-center justify-between sm:mb-14">
          <Link href="/feed" className="inline-flex items-center gap-2 rounded-full border border-default bg-surface px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-subtle hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Back to feed
          </Link>
          <Link href="/" className="text-sm font-extrabold tracking-tight text-primary">Snap<span className="text-secondary">Trek</span></Link>
        </header>

        <section className="mb-9 max-w-2xl sm:mb-12">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-xs font-bold text-brand">
            <Sparkles className="h-3.5 w-3.5" /> YOUR TRAVEL STUDIO
          </div>
          <h1 className="text-4xl font-black tracking-[-0.05em] text-primary sm:text-5xl">What would you like to <span className="text-brand">share?</span></h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted">Pick a format and tell the story your way. Your photos and places stay at the heart of every post.</p>
        </section>

        <section aria-label="Choose a format" className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {creationTypes.map(({ href, eyebrow, title, description, icon: Icon, detail, style, iconStyle }) => (
            <Link
              key={href}
              href={href}
              className="group relative flex min-h-[280px] flex-col overflow-hidden rounded-[28px] border border-default bg-surface p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand sm:min-h-[300px] sm:p-7 last:sm:col-span-2 last:lg:col-span-1"
            >
              <div aria-hidden="true" className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${style} opacity-70 transition-opacity group-hover:opacity-100`} />
              <div className="relative flex h-full flex-1 flex-col">
                <div className="mb-8 flex items-start justify-between">
                  <span className={`grid h-14 w-14 place-items-center rounded-2xl ${iconStyle}`}><Icon className="h-6 w-6" /></span>
                  <span className="rounded-full border border-default bg-canvas/70 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-muted">{eyebrow}</span>
                </div>
                <div className="mt-auto">
                  <h2 className="text-2xl font-extrabold tracking-tight text-primary">{title}</h2>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-muted">{description}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-default pt-4">
                    <span className="flex items-center gap-2 text-xs font-semibold text-muted">
                      {href === "/upload/story" ? <Clock3 className="h-3.5 w-3.5 text-brand" /> : <MapPin className="h-3.5 w-3.5 text-secondary" />}
                      {detail}
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-brand-ink transition-transform group-hover:translate-x-1"><ArrowRight className="h-4 w-4" /></span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </section>

        <p className="mt-8 text-center text-xs text-muted">Keep it real, keep it kind, and tag the places you want others to discover.</p>
      </div>
    </main>
  );
}
