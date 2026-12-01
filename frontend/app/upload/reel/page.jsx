"use client";

import { useEffect, useState } from "react";
import { FileVideo, ImagePlus, Loader2, CheckCircle, MapPin, DollarSign, Users, Star, Clock, List, ChevronRight, ChevronLeft, ArrowLeft } from "lucide-react";
import api from "../../../utils/api";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { uploadToCloudinary } from "../../../lib/uploadToCloudinary";

const MAX_VIDEO_SIZE = 200 * 1024 * 1024;
const MAX_COVER_SIZE = 10 * 1024 * 1024;

export default function UploadReel() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "",
    place: "",
    price: "",
    seats: "",
    rating: "",
    duration: "",
    highlights: [""],
    itinerary: [{ day: "Day 1", activities: [""] }],
    stay: { name: "", desc: "", price: "", rating: "" },
  });

  const [video, setVideo] = useState(null);
  const [thumb, setThumb] = useState(null);
  const [videoPreview, setVideoPreview] = useState(null);
  const [thumbPreview, setThumbPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    return () => {
      if (videoPreview) URL.revokeObjectURL(videoPreview);
      if (thumbPreview) URL.revokeObjectURL(thumbPreview);
    };
  }, [videoPreview, thumbPreview]);

  const updateForm = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const selectVideo = (file) => {
    if (!file) return;
    setErrorMessage("");
    if (!file.type.startsWith("video/")) return setErrorMessage("Choose a video file for your reel.");
    if (file.size > MAX_VIDEO_SIZE) return setErrorMessage("Choose a video smaller than 200 MB.");
    setVideo(file);
    setVideoPreview(URL.createObjectURL(file));
  };

  const selectCover = (file) => {
    if (!file) return;
    setErrorMessage("");
    if (!file.type.startsWith("image/")) return setErrorMessage("Choose an image file for your reel cover.");
    if (file.size > MAX_COVER_SIZE) return setErrorMessage("Choose a cover image smaller than 10 MB.");
    setThumb(file);
    setThumbPreview(URL.createObjectURL(file));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.place.trim()) {
        setStep(1);
        setErrorMessage("Add a trip title and destination before publishing.");
        return;
    }
    if (!video || !thumb) {
        setStep(4);
        setErrorMessage("Add both a video and a cover image before publishing.");
        return;
    }
    setLoading(true);
    setErrorMessage("");

    try {
        const video_url = await uploadToCloudinary(video, "video");
        const image_url = await uploadToCloudinary(thumb, "image");
        if (!video_url || !image_url) throw new Error("Media upload did not return valid links.");

        const body = {
          ...form,
          price: Number(form.price) || 0,
          seats: Number(form.seats) || 0,
          rating: Number(form.rating) || 0,
          stay: {
            ...form.stay,
            price: Number(form.stay.price) || 0,
            rating: Number(form.stay.rating) || 0,
          },
          video_url,
          image_url,
          itinerary_days: form.itinerary // Map to schema field name
        };

        const res = await api.post("/reels", body);

        if (res.status === 200 || res.status === 201) {
            setStatus("success");
            setTimeout(() => {
                router.push("/reels");
            }, 2000);
        }
    } catch (err) {
        console.error(err);
        setErrorMessage(err.response?.data?.error || err.message || "Upload failed. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  const nextStep = () => {
    if (step === 1 && (!form.title.trim() || !form.place.trim())) {
      setErrorMessage("Add a trip title and destination to continue.");
      return;
    }
    if (step === 1) {
      const price = Number(form.price || 0);
      const seats = Number(form.seats || 0);
      const rating = Number(form.rating || 0);
      if (!Number.isInteger(price) || price < 0 || !Number.isInteger(seats) || seats < 0 || !Number.isFinite(rating) || rating < 0 || rating > 5) {
        setErrorMessage("Price and seats must be whole non-negative numbers, and rating must be from 0 to 5.");
        return;
      }
    }
    setErrorMessage("");
    setStep((current) => Math.min(current + 1, 4));
  };
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  if (status === "success") {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <div className="bg-surface border border-default p-10 rounded-3xl text-center max-w-md w-full shadow-xl animate-in zoom-in duration-500">
           <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-secondary" />
           </div>
           <h2 className="text-3xl font-bold mb-3 text-primary">Reel published</h2>
           <p className="text-muted">Your travel reel has been uploaded successfully.</p>
           <p className="mt-2 text-sm text-muted">Taking you to your reels…</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-canvas px-4 py-8 text-primary sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/upload" className="mb-8 inline-flex items-center gap-2 rounded-full border border-default bg-surface px-4 py-2.5 text-sm font-semibold text-muted transition hover:bg-subtle hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> All formats
        </Link>

      <div className="mx-auto mb-8 w-full max-w-2xl">
        <h1 className="text-3xl font-black tracking-tight text-primary sm:text-4xl">Create a <span className="text-brand">travel reel</span></h1>
        <p className="mt-2 text-sm text-muted">Build a short video story with the details that help others plan.</p>
        <div className="mt-6 flex justify-between items-start px-1 sm:px-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className={`h-1.5 w-full rounded-full transition-colors duration-300 ${step >= i ? "bg-brand" : "bg-subtle"}`} />
                <span className={`text-[10px] font-semibold ${step === i ? "text-primary" : "text-muted"}`}>{["Details", "Plan", "Stay", "Media"][i - 1]}</span>
              </div>
            ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-default bg-surface p-5 shadow-xl sm:p-8">

        <form onSubmit={submitHandler} className="relative">
          {errorMessage && <p role="alert" className="mb-6 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-sm text-brand">{errorMessage}</p>}

          {/* STEP 1: BASIC INFO */}
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold flex items-center gap-3 mb-8"><Clock className="text-secondary" /> Trip Details</h2>

              <div className="group relative">
                <input
                    className="w-full rounded-xl border border-default bg-subtle p-4 text-lg text-primary outline-none transition placeholder:text-muted focus:border-brand/60 focus:ring-2 focus:ring-brand/10"
                    placeholder="Trip title (e.g. Hidden Waterfalls of Bali)"
                    aria-label="Trip title"
                    maxLength={100}
                    required
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex-1 relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                    <input
                        className="w-full rounded-xl border border-default bg-subtle p-4 pl-12 text-primary outline-none transition placeholder:text-muted focus:border-secondary/60 focus:ring-2 focus:ring-secondary/10"
                        placeholder="Destination"
                        aria-label="Destination"
                        maxLength={100}
                        required
                        value={form.place}
                        onChange={(e) => updateForm("place", e.target.value)}
                    />
                  </div>
                  <div className="flex-1 relative">
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-5 h-5" />
                    <input
                        className="w-full rounded-xl border border-default bg-subtle p-4 pl-12 text-primary outline-none transition placeholder:text-muted focus:border-secondary/60 focus:ring-2 focus:ring-secondary/10"
                        placeholder="Duration (e.g., 3 Days, 2 Nights)"
                        aria-label="Trip duration"
                        maxLength={60}
                        value={form.duration}
                        onChange={(e) => updateForm("duration", e.target.value)}
                    />
                  </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
                    <input
                        className="w-full rounded-xl border border-default bg-subtle p-3.5 pl-10 text-primary outline-none transition placeholder:text-muted focus:border-brand/60 sm:p-4 sm:pl-10"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Price"
                        aria-label="Estimated trip price"
                        value={form.price}
                        onChange={(e) => updateForm("price", e.target.value)}
                    />
                </div>
                <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
                    <input
                        className="w-full rounded-xl border border-default bg-subtle p-3.5 pl-10 text-primary outline-none transition placeholder:text-muted focus:border-brand/60 sm:p-4 sm:pl-10"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Seats"
                        aria-label="Available seats"
                        value={form.seats}
                        onChange={(e) => updateForm("seats", e.target.value)}
                    />
                </div>
                <div className="relative">
                    <Star className="absolute left-4 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
                    <input
                        className="w-full rounded-xl border border-default bg-subtle p-3.5 pl-10 text-primary outline-none transition placeholder:text-muted focus:border-brand/60 sm:p-4 sm:pl-10"
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        placeholder="Rating"
                        aria-label="Rating from 0 to 5"
                        value={form.rating}
                        onChange={(e) => updateForm("rating", e.target.value)}
                    />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: HIGHLIGHTS & ITINERARY */}
          {step === 2 && (
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold flex items-center gap-3 mb-4"><List className="text-secondary" /> Highlights & Plan</h2>

              <div>
                <label className="text-muted text-sm font-semibold uppercase tracking-wider mb-3 block px-1">Top Features</label>
                <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                    {form.highlights.map((h, i) => (
                    <input
                        key={i}
                        className="w-full p-4 rounded-xl bg-subtle border border-default focus:border-secondary/50 outline-none transition-all"
                        placeholder={`Feature #${i + 1}`}
                        value={h}
                        onChange={(e) => {
                        const copy = [...form.highlights];
                        copy[i] = e.target.value;
                        updateForm("highlights", copy);
                        }}
                    />
                    ))}
                </div>
                <button
                type="button"
                className="mt-3 rounded-lg bg-secondary/10 px-4 py-2 text-sm font-bold text-secondary transition-colors hover:bg-secondary/15"
                onClick={() => updateForm("highlights", [...form.highlights, ""])}
                >
                + Add Feature
                </button>
              </div>

              <div>
                <label className="text-muted text-sm font-semibold uppercase tracking-wider mb-3 block px-1">Day Wise Plan</label>
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {form.itinerary.map((day, i) => (
                    <div key={i} className="bg-subtle p-5 rounded-2xl border border-default">
                        <input
                        className="w-full bg-transparent border-b border-default pb-2 mb-4 font-bold text-secondary outline-none"
                        value={day.day}
                        onChange={(e) => {
                            updateForm("itinerary", form.itinerary.map((item, index) => index === i ? { ...item, day: e.target.value } : item));
                        }}
                        />
                        {day.activities.map((a, j) => (
                        <input
                            key={j}
                            className="w-full p-3 rounded-xl bg-subtle border border-default outline-none text-sm transition-all mb-2 focus:border-secondary/30"
                            placeholder="Activity"
                            value={a}
                            onChange={(e) => {
                            updateForm("itinerary", form.itinerary.map((item, index) => index === i ? {
                              ...item,
                              activities: item.activities.map((activity, activityIndex) => activityIndex === j ? e.target.value : activity),
                            } : item));
                            }}
                        />
                        ))}
                        <button
                        type="button"
                        className="text-muted hover:text-secondary text-xs font-bold transition-colors"
                        onClick={() => {
                            updateForm("itinerary", form.itinerary.map((item, index) => index === i ? { ...item, activities: [...item.activities, ""] } : item));
                        }}
                        >
                        + Add Activity
                        </button>
                    </div>
                    ))}
                </div>
                <button
                type="button"
                className="mt-4 rounded-full bg-secondary/10 px-5 py-2.5 text-xs font-bold text-secondary transition-colors hover:bg-secondary/15"
                onClick={() => updateForm("itinerary", [...form.itinerary, { day: `Day ${form.itinerary.length + 1}`, activities: [""] }])}
                >
                + Extend Journey
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: STAY INFO */}
          {step === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold flex items-center gap-3 mb-8"><Star className="text-brand" /> Accommodation</h2>

              <div className="space-y-4">
                  <input
                    className="w-full p-4 rounded-2xl bg-subtle border border-default focus:border-brand/50 outline-none"
                    placeholder="Stay Name (e.g., Grand Hyatt)"
                    value={form.stay.name}
                    onChange={(e) => updateForm("stay", { ...form.stay, name: e.target.value })}
                  />
                  <textarea
                    className="w-full p-4 rounded-2xl bg-subtle border border-default focus:border-brand/50 outline-none min-h-[120px]"
                    placeholder="Short description of the stay"
                    value={form.stay.desc}
                    onChange={(e) => updateForm("stay", { ...form.stay, desc: e.target.value })}
                  />
                  <div className="flex gap-4">
                    <input
                        className="flex-1 p-4 rounded-2xl bg-subtle border border-default focus:border-brand/50 outline-none"
                        placeholder="Price/Night"
                        value={form.stay.price}
                        onChange={(e) => updateForm("stay", { ...form.stay, price: e.target.value })}
                    />
                    <input
                        className="flex-1 p-4 rounded-2xl bg-subtle border border-default focus:border-brand/50 outline-none"
                        placeholder="Rating (1-5)"
                        value={form.stay.rating}
                        onChange={(e) => updateForm("stay", { ...form.stay, rating: e.target.value })}
                    />
                  </div>
              </div>
            </div>
          )}

          {/* STEP 4: MEDIA UPLOAD */}
          {step === 4 && (
            <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
              <h2 className="text-2xl font-bold flex items-center gap-3 mb-8"><FileVideo className="text-brand" /> Capturing the Trek</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                  {/* VIDEO UPLOAD */}
                  <label htmlFor="reel-video" className="relative flex aspect-[9/16] cursor-pointer items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-default bg-subtle p-4 transition-all hover:border-brand/50 focus-within:ring-2 focus-within:ring-brand/30 group">
                    {videoPreview ? (
                      <video src={videoPreview} className="pointer-events-none h-full w-full rounded-2xl object-cover shadow-lg" autoPlay muted loop />
                    ) : (
                      <div className="flex flex-col items-center text-muted group-hover:text-brand">
                        <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <FileVideo className="w-8 h-8" />
                        </div>
                        <span className="font-bold text-sm">Choose reel video</span>
                        <span className="mt-1 text-center text-[10px] leading-4 text-muted">MP4, WebM or MOV · up to 200 MB</span>
                      </div>
                    )}
                    {videoPreview && <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full photo-glass-dark px-3 py-1.5 text-[10px] font-bold">Tap to change video</span>}
                    <input id="reel-video" type="file" accept="video/mp4,video/webm,video/quicktime" className="sr-only" aria-label="Choose reel video" onChange={(e) => { selectVideo(e.target.files?.[0]); e.target.value = ""; }} />
                  </label>

                  {/* THUMBNAIL UPLOAD */}
                  <label htmlFor="reel-cover" className="relative flex aspect-[9/16] cursor-pointer items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-default bg-subtle p-4 transition-all hover:border-secondary/50 focus-within:ring-2 focus-within:ring-secondary/30 group">
                    {thumbPreview ? (
                      <img src={thumbPreview} className="pointer-events-none h-full w-full rounded-2xl object-cover shadow-lg" alt="Reel cover preview" />
                    ) : (
                      <div className="flex flex-col items-center text-muted group-hover:text-secondary">
                        <div className="w-16 h-16 bg-brand/10 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <ImagePlus className="w-8 h-8" />
                        </div>
                        <span className="font-bold text-sm">Choose cover image</span>
                        <span className="mt-1 text-center text-[10px] leading-4 text-muted">JPG, PNG or WebP · up to 10 MB</span>
                      </div>
                    )}
                    {thumbPreview && <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full photo-glass-dark px-3 py-1.5 text-[10px] font-bold">Tap to change cover</span>}
                    <input id="reel-cover" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose reel cover image" onChange={(e) => { selectCover(e.target.files?.[0]); e.target.value = ""; }} />
                  </label>
              </div>
            </div>
          )}

          {/* FOOTER NAVIGATION */}
          <div className="mt-8 flex gap-3 border-t border-default bg-surface pt-5">
              {step > 1 && (
                <button
                    type="button"
                    onClick={prevStep}
                    className="flex-1 rounded-xl border border-default bg-surface px-5 py-3.5 font-bold text-primary transition-colors hover:bg-subtle flex items-center justify-center gap-2"
                >
                    <ChevronLeft className="w-5 h-5" /> Back
                </button>
              )}

              {step < 4 ? (
                <button
                    type="button"
                    onClick={nextStep}
                    className="flex-[2] rounded-xl bg-brand px-5 py-3.5 font-bold text-brand-ink shadow-md shadow-brand/15 transition-all hover:bg-brand-hover flex items-center justify-center gap-2"
                >
                    Continue <ChevronRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                    type="submit"
                    disabled={loading || !video || !thumb}
                    className="flex-[2] rounded-xl bg-brand px-5 py-3.5 font-bold text-brand-ink shadow-md shadow-brand/15 transition-all hover:bg-brand-hover flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <>
                            <Loader2 className="animate-spin w-5 h-5" /> Submitting...
                        </>
                    ) : (
                        "Publish Reel"
                    )}
                </button>
              )}
          </div>

        </form>
      </div>
      </div>
    </main>
  );
}
