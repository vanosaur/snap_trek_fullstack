'use client';

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowRight, Compass, Heart, MapPin, Play, Sparkles, Users } from "lucide-react";
import Logo from "../components/Logo";

const travelPhotos = {
  coast: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1000&q=85",
  mountain: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=85",
  lake: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=85",
  desert: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=500&q=85",
};

export default function WelcomeScreen() {
  return (
    <main className="min-h-screen overflow-hidden bg-canvas text-primary selection:bg-brand/20">
      <nav className="relative z-20 mx-auto flex w-full max-w-[1400px] items-center justify-between px-5 py-5 sm:px-8 lg:px-14 lg:py-7">
        <Link href="/" className="flex items-center gap-2.5" aria-label="SnapTrek home">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-subtle"><Logo className="h-7 w-7" /></span>
          <span className="text-[21px] font-extrabold tracking-[-0.06em]">snap<span className="text-secondary">trek</span></span>
        </Link>
        <div className="hidden items-center gap-9 text-sm font-semibold text-muted md:flex">
          <Link href="/explore" className="transition hover:text-secondary">Explore</Link>
          <Link href="/feed" className="transition hover:text-secondary">Community</Link>
          <Link href="/reels" className="transition hover:text-secondary">Travel reels</Link>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <Link href="/login" className="hidden px-2 py-2 text-sm font-bold text-primary transition hover:text-secondary sm:inline-flex">Log in</Link>
          <Link href="/signup" className="inline-flex items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-sm font-bold text-brand-ink shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-hover sm:px-5">
            Join SnapTrek <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </nav>

      <section className="relative mx-auto grid w-full max-w-[1400px] items-center gap-8 px-5 pb-12 pt-4 sm:gap-10 sm:px-8 sm:pb-16 sm:pt-8 lg:grid-cols-[0.92fr_1.08fr] lg:pt-4 lg:min-h-[760px] lg:px-14 lg:pb-24">
        <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-subtle opacity-70 blur-3xl" />
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }} className="relative z-10 max-w-[570px] py-4 sm:py-8 lg:py-0">
          <div className="mb-5 sm:mb-7 inline-flex items-center gap-2 rounded-full border border-default bg-surface/90 px-3 py-1.5 sm:px-3.5 sm:py-2 text-[11px] sm:text-xs font-bold text-secondary shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#f59e0b]" /> REAL PLACES. REAL PEOPLE. YOUR NEXT STORY.
          </div>
          <h1 className="max-w-[650px] text-[2.5rem] font-extrabold leading-[1.02] tracking-[-0.06em] sm:text-6xl sm:leading-[0.99] sm:tracking-[-0.075em] lg:text-[5.15rem]">
            The world is better <span className="font-serif font-medium italic text-secondary">together.</span>
          </h1>
          <p className="mt-6 max-w-[490px] text-base leading-7 text-muted sm:text-lg sm:leading-8">
            Find your people, swap the places you love, and turn “someday” into your next trip. A travel community made for the moments in between.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-brand px-7 text-sm font-bold text-brand-ink shadow-lg shadow-brand/20 transition hover:-translate-y-0.5 hover:bg-brand-hover">
              Find your next story <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link href="/explore" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-default bg-surface/90 px-7 text-sm font-bold text-primary transition hover:bg-surface">
              <Compass className="h-4 w-4 text-secondary" /> Explore the community
            </Link>
          </div>
          <div className="mt-9 flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {[
                "photo-1534528741775-53994a69daeb", "photo-1500648767791-00dcc994a43e", "photo-1531123897727-8f129e1688ce", "photo-1506794778202-cad84cf45f1d",
              ].map((id) => <Image key={id} src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=96&q=80`} alt="SnapTrek community member" width={36} height={36} className="h-9 w-9 rounded-full border-[3px] border-canvas object-cover" />)}
            </div>
            <p className="text-xs leading-5 text-muted"><span className="font-extrabold text-primary">A little more connected</span><br />with travelers around the world</p>
          </div>
        </motion.div>

        <div className="relative mx-auto h-[380px] w-full max-w-[640px] sm:h-[590px] md:h-[630px]">
          <div className="absolute right-[2%] top-[3%] h-[78%] w-[84%] sm:h-[76%] sm:w-[78%] overflow-hidden rounded-[1.75rem] shadow-[0_28px_80px_rgba(17,24,39,0.18)] sm:rounded-[2.5rem]">
            <Image src={travelPhotos.coast} alt="Colorful coastal village on the Italian Riviera" fill priority sizes="(max-width: 768px) 84vw, 48vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14251d]/75 via-transparent to-black/10" />
            <div className="absolute left-4 top-4 sm:left-5 sm:top-5 flex items-center gap-2 rounded-full px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold photo-glass-dark">
              <span className="h-2 w-2 rounded-full bg-secondary" /> Stories from the community
            </div>
            <div className="absolute bottom-5 left-5 right-5 text-white sm:bottom-8 sm:left-8 sm:right-6">
              <div className="mb-1.5 sm:mb-2 flex items-center gap-1.5 text-xs font-semibold text-white/80"><MapPin className="h-3.5 w-3.5" /> Cinque Terre, Italy</div>
              <p className="max-w-[360px] text-xl font-bold leading-tight tracking-tight sm:text-3xl">The long way is usually the best way.</p>
              <div className="mt-3 sm:mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Image src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="Maya" width={34} height={34} className="h-7 w-7 sm:h-8 sm:w-8 rounded-full border border-white/60 object-cover" />
                  <span className="text-xs font-semibold">Maya Chen <span className="text-white/60">· 2h ago</span></span>
                </div>
                <span className="flex items-center gap-1.5 text-xs font-semibold"><Heart className="h-4 w-4 fill-white" /> 248</span>
              </div>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, x: 24, y: 10 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ delay: 0.35, duration: 0.6 }} className="hidden sm:block absolute bottom-[4%] left-0 w-[46%] overflow-hidden rounded-[1.5rem] border-[5px] border-canvas bg-surface shadow-[0_18px_45px_rgba(17,24,39,0.2)] sm:bottom-[3%] sm:w-[43%] sm:rounded-[1.8rem]">
            <div className="relative h-44 sm:h-56"><Image src={travelPhotos.mountain} alt="Hikers exploring a mountain trail" fill sizes="(max-width: 768px) 42vw, 25vw" className="object-cover" /><span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-surface/90 text-brand-ink"><Play className="ml-0.5 h-3.5 w-3.5 fill-current" /></span></div>
            <div className="p-3.5 sm:p-4"><div className="flex items-center justify-between"><span className="text-xs font-extrabold">Weekend trail crew</span><ArrowDownRight className="h-4 w-4 text-secondary" /></div><div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted"><Users className="h-3.5 w-3.5" /> 12 travelers · Dolomites</div></div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.55 }} className="absolute right-1 bottom-2 flex max-w-[205px] items-center gap-3 rounded-2xl border border-default bg-surface/95 p-2.5 shadow-[0_14px_38px_rgba(17,24,39,0.14)] backdrop-blur-md sm:bottom-auto sm:right-[-1%] sm:top-[62%] sm:max-w-[235px] sm:p-3.5">
            <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-xl"><Image src={travelPhotos.lake} alt="Alpine lake" fill sizes="48px" className="object-cover" /></div>
            <div><p className="text-[11px] font-extrabold text-primary">A place you saved</p><p className="mt-0.5 sm:mt-1 text-[10px] text-muted">Lago di Braies · Italy</p><div className="mt-1 sm:mt-1.5 flex gap-0.5 text-[#f59e0b]">★★★★★</div></div>
          </motion.div>
          <div className="absolute left-[2%] top-[2%] -z-0 h-16 w-16 overflow-hidden rounded-full border-[4px] border-canvas shadow-lg sm:left-[5%] sm:top-[4%] sm:h-28 sm:w-28 sm:border-[5px]"><Image src={travelPhotos.desert} alt="Desert landscape" fill sizes="112px" className="object-cover" /></div>
          <div className="absolute bottom-[6%] right-[9%] h-14 w-14 rounded-full border border-white/70 bg-brand/10 blur-[1px] sm:h-20 sm:w-20" />
        </div>
      </section>

      <section className="border-t border-default bg-canvas">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-5 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-14">
          <p className="text-xs font-bold uppercase tracking-[0.17em] text-muted">More than a photo feed</p>
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold text-muted sm:gap-x-10">
            <span className="flex items-center gap-2"><Play className="h-4 w-4 text-secondary" /> Reels & stories</span>
            <span className="flex items-center gap-2"><Users className="h-4 w-4 text-secondary" /> Find your people</span>
            <span className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-secondary" /> Plan something new</span>
          </div>
          <Link href="/signup" className="hidden items-center gap-1 text-sm font-bold text-secondary md:inline-flex">Come along <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
      <footer className="bg-canvas px-5 py-5 text-center text-xs text-muted">© {new Date().getFullYear()} SnapTrek · Made for the stories you bring back.</footer>
    </main>
  );
}
