"use client";

import { useState, useEffect } from "react";
import api from "@/utils/api";
import DesktopSidebar from "@/components/DesktopSidebar";
import BottomNav from "@/components/BottomNav";
import { Search, MapPin, DollarSign, Filter, Compass, Sparkles, Wand2 } from "lucide-react";
import Link from "next/link";
import { isAxiosError } from "axios";

export default function ExplorePage() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [magicQuery, setMagicQuery] = useState("");
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  const [aiReasoning, setAiReasoning] = useState("");
  const [searchError, setSearchError] = useState("");

  const [params, setParams] = useState({
    place: "",
    maxPrice: "",
  });

  const fetchReels = async () => {
    setLoading(true);
    setAiReasoning(""); // Reset AI reasoning when doing manual search
    try {
      const queryParams = new URLSearchParams();
      if (params.place) queryParams.append("place", params.place);
      if (params.maxPrice) queryParams.append("maxPrice", params.maxPrice);

      const res = await api.get(`/reels?${queryParams.toString()}`);

      if (res.data && res.data.reels) {
        setReels(res.data.reels);
      } else {
        setReels(res.data);
      }
    } catch (error) {
      console.error("Failed to fetch search results", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMagicSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!magicQuery.trim()) return;

    setIsMagicLoading(true);
    setLoading(true);
    setSearchError("");
    try {
      const res = await api.post("/ai/search", { query: magicQuery });
      setReels(res.data.reels);
      setAiReasoning(res.data.filters.reasoning);

      // Update the regular filters to match what AI found
      setParams({
        place: res.data.filters.place || "",
        maxPrice: res.data.filters.maxPrice || "",
      });
    } catch (error) {
      console.error("AI Search failed", error);
      setSearchError(isAxiosError(error) ? error.response?.data?.error || "Magic Search could not complete. Please try again." : "Magic Search could not complete. Please try again.");
    } finally {
      setIsMagicLoading(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReels();
  };

  return (
    <div className="flex min-h-dvh bg-canvas text-primary selection:bg-brand/30 lg:h-dvh">
      {/* Desktop Sidebar */}
      <div className="hidden w-[300px] shrink-0 border-r border-default lg:block">
        <DesktopSidebar active="explore" onCreateClick={() => {}} />
      </div>

      <div className="relative min-h-0 flex-1 overflow-y-auto pb-24 lg:pb-0">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8">

          <div className="flex items-center gap-3 sm:gap-4 mb-5 sm:mb-8">
            <div className="p-2.5 sm:p-3 bg-gradient-to-tr from-teal-500/20 to-secondary/20 rounded-2xl border border-teal-500/20 shadow-[0_0_20px_rgba(20,184,166,0.15)] shrink-0">
               <Compass className="w-6 h-6 sm:w-8 sm:h-8 text-secondary" />
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight text-primary">
              Explore <span className="text-brand">Destinations</span>
            </h1>
          </div>

          <div className="mb-6 flex justify-end">
            <Link href="/trips" className="text-sm font-semibold text-secondary hover:text-secondary">Plan a five-day trip →</Link>
          </div>

          {/* AI Magic Search Section */}
          <div className="mb-8 sm:mb-10 group">
             <div className="flex items-center gap-2 mb-3 px-2">
                <Sparkles className="w-4 h-4 text-secondary animate-pulse" />
                <span className="text-xs font-bold text-muted uppercase tracking-[0.2em]">AI Magic Search</span>
             </div>

             <form onSubmit={handleMagicSearch} className="relative flex flex-col gap-2.5 sm:block">
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 sm:left-5 flex items-center pointer-events-none">
                     <Wand2 className={`w-5 h-5 transition-colors ${isMagicLoading ? "text-secondary animate-spin" : "text-muted group-focus-within:text-secondary"}`} />
                  </div>
                  <input
                    type="text"
                    placeholder="Ask AI: 'Cold place under 50k'..."
                    value={magicQuery}
                    onChange={(e) => setMagicQuery(e.target.value)}
                    className="w-full bg-subtle border border-default rounded-2xl sm:rounded-3xl py-4 sm:py-5 pl-12 sm:pl-14 pr-4 sm:pr-36 text-sm sm:text-base text-primary focus:outline-none focus:ring-2 focus:ring-teal-500/50 backdrop-blur-xl hover:bg-subtle transition-all placeholder:text-muted shadow-2xl"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isMagicLoading}
                  className="w-full sm:w-auto sm:absolute sm:right-2 sm:top-2 sm:bottom-2 py-3.5 sm:py-0 px-6 bg-brand rounded-2xl text-brand-ink font-bold text-sm shadow-lg hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                >
                  {isMagicLoading ? "Thinking..." : "Find Magic"}
                </button>
             </form>

             {aiReasoning && (
                <div className="mt-3 px-4 py-2 bg-brand/10 border border-teal-500/20 rounded-xl text-[11px] text-secondary animate-in fade-in slide-in-from-top-1 duration-500">
                   ✨ AI Analysis: {aiReasoning}
                </div>
             )}
             {searchError && <p role="alert" className="mt-3 px-4 text-sm text-brand">{searchError}</p>}
          </div>

          <div className="flex items-center gap-3 mb-6 px-2 opacity-50">
             <div className="h-[1px] flex-1 bg-subtle" />
             <span className="text-[10px] font-bold uppercase tracking-widest text-muted">Or use filters</span>
             <div className="h-[1px] flex-1 bg-subtle" />
          </div>

          <form onSubmit={handleSearch} className="glass-panel bg-subtle border border-default backdrop-blur-xl p-4 sm:p-5 lg:p-6 rounded-[2rem] shadow-2xl mb-10 space-y-4 lg:space-y-0 lg:flex lg:gap-4 lg:w-3/4 relative z-10 before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/5 before:to-transparent before:rounded-[2rem] before:pointer-events-none hover:border-default transition-all duration-300">
            <div className="flex-1 relative group">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary/60 group-focus-within:text-secondary transition-colors w-5 h-5" />
              <input
                type="text"
                placeholder="Where to?"
                value={params.place}
                onChange={(e) => setParams({ ...params, place: e.target.value })}
                className="w-full bg-subtle border border-default rounded-2xl py-4 pl-12 pr-4 text-primary focus:outline-none focus:ring-2 focus:ring-teal-500/50 hover:bg-subtle transition-all placeholder:text-muted"
              />
            </div>

            <div className="flex-1 relative group">
              <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary/60 group-focus-within:text-secondary transition-colors w-5 h-5" />
              <input
                type="number"
                placeholder="Max Price (₹)"
                value={params.maxPrice}
                onChange={(e) => setParams({ ...params, maxPrice: e.target.value })}
                className="w-full bg-subtle border border-default rounded-2xl py-4 pl-12 pr-4 text-primary focus:outline-none focus:ring-2 focus:ring-secondary/50 hover:bg-subtle transition-all placeholder:text-muted"
              />
            </div>

            <button
              type="submit"
              className="w-full lg:w-auto px-8 py-4 bg-subtle hover:bg-subtle border border-default font-bold rounded-2xl text-primary transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              <span>Filter</span>
            </button>
          </form>

          {/* Results Grid */}
          <div className="relative">
             {/* Background glow for grid */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-brand/10 blur-[120px] rounded-full pointer-events-none -z-10" />

            {loading ? (
                <div className="text-center py-32 text-muted flex flex-col items-center gap-4">
                  <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
                  <p className="animate-pulse font-medium tracking-wide">Searching the globe...</p>
                </div>
            ) : reels.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {reels.map((reel: any, index: number) => (
                  <DestinationCard key={reel.id} reel={reel} delay={index * 50} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-subtle border border-default rounded-[2rem] backdrop-blur-sm text-muted flex flex-col items-center shadow-xl">
                <div className="w-20 h-20 bg-subtle/50 rounded-full flex items-center justify-center mb-6 border border-default">
                   <Filter className="w-10 h-10 text-muted" />
                </div>
                <p className="text-xl font-medium text-primary mb-2">No destinations found</p>
                <p className="text-sm">Try adjusting your filters to find something amazing.</p>
              </div>
            )}
          </div>

        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function DestinationCard({ reel, delay }: { reel: any; delay: number }) {
  const initialImage = typeof reel.image_url === "string" ? reel.image_url : "";
  // Seeded `/images/...` URLs are not frontend assets, so avoid rendering broken image icons for them.
  const [imageFailed, setImageFailed] = useState(!initialImage || initialImage.startsWith("/images/"));

  return (
    <article
      className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-default bg-surface transition-all duration-500 hover:border-secondary/40 hover:shadow-[0_0_30px_rgba(13,148,136,0.15)]"
      style={{ animationDelay: `${delay}ms` }}
    >
      {imageFailed ? (
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-brand/25 via-subtle to-secondary/25">
          <div className="absolute inset-0 grid place-items-center">
            <div className="grid h-20 w-20 place-items-center rounded-[28px] border border-white/50 bg-surface/70 text-secondary shadow-xl backdrop-blur-md">
              <MapPin className="h-9 w-9" />
            </div>
          </div>
        </div>
      ) : (
        <img
          src={initialImage}
          alt={reel.place || "Travel destination"}
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111827]/90 via-[#111827]/40 to-transparent" />
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex flex-col justify-end p-6">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h3 className="mb-1 text-2xl font-bold text-white drop-shadow-lg">{reel.place || "Unknown"}</h3>
            <div className="flex gap-2 text-xs font-semibold">
              <span className="rounded-full border border-brand/50 bg-brand/20 px-3 py-1 text-white">₹ {reel.price || "Free"}</span>
              {reel.duration && <span className="rounded-full border border-white/30 bg-black/30 px-3 py-1 text-white">{reel.duration}</span>}
            </div>
          </div>
        </div>
        <button className="pointer-events-auto translate-y-0 opacity-100 sm:translate-y-6 sm:opacity-0 rounded-xl border border-white/30 bg-black/55 px-4 py-3 text-sm font-bold tracking-wide text-white shadow-xl backdrop-blur-md transition-all duration-300 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          View Details
        </button>
      </div>
    </article>
  );
}
