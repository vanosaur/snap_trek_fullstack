"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Map, Sparkles, Trash2 } from "lucide-react";
import DesktopSidebar from "../../components/DesktopSidebar";
import BottomNav from "../../components/BottomNav";
import api from "../../utils/api";

type TripPlan = {
  id: number;
  planId?: number;
  title: string;
  location: string;
  prompt?: string;
  price: number;
  duration: string;
  highlights: string[];
  itinerary_days?: { day: number; title: string; activities: string[] }[];
  itineraryDays?: { day: number; title: string; activities: string[] }[];
  stay: { type: string; description: string };
  createdAt: string;
};

export default function TripsPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [plans, setPlans] = useState<TripPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/ai/plans")
      .then(({ data }) => { if (active) setPlans(data); })
      .catch((err) => {
        if (active && err.response?.status === 401) router.replace("/login");
        else if (active) setError("Could not load your saved itineraries.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [router]);

  const createPlan = async (event: FormEvent) => {
    event.preventDefault();
    if (prompt.trim().length < 8) return setError("Add a little more detail to your travel request.");
    setGenerating(true);
    setError("");
    try {
      const { data } = await api.post("/ai/generate-itinerary", { prompt: prompt.trim() });
      setPlans((existing) => [{ ...data, id: data.planId }, ...existing]);
      setPrompt("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Could not create this trip plan. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const removePlan = async (id: number) => {
    try {
      await api.delete(`/ai/plans/${id}`);
      setPlans((existing) => existing.filter((plan) => plan.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.error || "Could not remove this trip plan.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-white md:flex">
      <div className="hidden md:block w-[300px] shrink-0"><DesktopSidebar active="trips" onCreateClick={() => router.push("/upload")} /></div>
      <main className="min-w-0 flex-1 overflow-y-auto pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto px-5 py-8 md:px-10 md:py-12">
          <div className="flex items-center gap-3 mb-3"><Map className="w-8 h-8 text-teal-400" /><h1 className="text-3xl md:text-4xl font-bold">Your trip plans</h1></div>
          <p className="text-zinc-400 mb-8">Describe the trip you have in mind. Magic Search will shape it into a saved five-day itinerary.</p>

          <form onSubmit={createPlan} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 md:p-7 mb-10">
            <label htmlFor="trip-prompt" className="block text-sm font-semibold text-zinc-200 mb-3">What kind of trip are you looking for?</label>
            <textarea id="trip-prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={1000} rows={4}
              placeholder="Plan a relaxed five-day food and culture trip somewhere warm, for two people, around ₹60,000..."
              className="w-full rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-white placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-teal-500/50" />
            {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}
            <div className="mt-4 flex items-center justify-between gap-4">
              <span className="text-xs text-zinc-500">AI estimates are suggestions; verify costs before booking.</span>
              <button type="submit" disabled={generating || prompt.trim().length < 8} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-blue-600 px-5 py-3 text-sm font-bold disabled:opacity-50">
                {generating ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {generating ? "Planning…" : "Create itinerary"}
              </button>
            </div>
          </form>

          <h2 className="text-xl font-bold mb-5">Saved itineraries</h2>
          {loading ? <p className="text-zinc-400">Loading your plans…</p> : plans.length === 0 ? (
            <div className="rounded-2xl border border-white/10 p-8 text-center text-zinc-400">Your saved itineraries will appear here.</div>
          ) : (
            <div className="space-y-5">
              {plans.map((plan) => (
                <article key={plan.id} className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 md:p-7">
                  <div className="flex flex-wrap justify-between gap-3 mb-5">
                    <div><p className="text-sm text-teal-300">{plan.location} · {plan.duration}</p><h3 className="text-2xl font-bold mt-1">{plan.title}</h3></div>
                    <div className="flex items-start gap-4"><p className="text-lg font-semibold">Approx. ₹{Number(plan.price).toLocaleString("en-IN")}</p><button onClick={() => removePlan(plan.id)} aria-label={`Delete ${plan.title}`} className="text-zinc-500 hover:text-rose-300"><Trash2 className="h-5 w-5" /></button></div>
                  </div>
                  {plan.highlights?.length > 0 && <p className="text-sm text-zinc-300 mb-5">{plan.highlights.join(" · ")}</p>}
                  <div className="grid gap-3 md:grid-cols-2">
                    {(plan.itinerary_days || plan.itineraryDays || []).map((day) => (
                      <section key={day.day} className="rounded-2xl bg-black/40 border border-white/5 p-4">
                        <h4 className="font-semibold text-white">Day {day.day}: {day.title}</h4>
                        <ul className="list-disc list-inside mt-2 space-y-1 text-sm text-zinc-400">{day.activities.map((activity, index) => <li key={`${day.day}-${index}`}>{activity}</li>)}</ul>
                      </section>
                    ))}
                  </div>
                  {plan.stay && <p className="mt-5 text-sm text-zinc-300"><span className="font-semibold">Stay suggestion:</span> {plan.stay.type} — {plan.stay.description}</p>}
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
