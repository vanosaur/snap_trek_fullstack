"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Check, ImagePlus, Loader2, MapPin, X } from "lucide-react";
import api from "../utils/api";
import { uploadToCloudinary } from "../lib/uploadToCloudinary";

const MAX_IMAGE_SIZE = 12 * 1024 * 1024;

export default function UploadPost({ onUploadSuccess, onClose }) {
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!preview) return undefined;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleImageSelect = (file) => {
    if (!file) return;
    setErrorMessage("");
    if (!file.type.startsWith("image/")) {
      setErrorMessage("Choose an image file to continue.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage("Choose an image smaller than 12 MB.");
      return;
    }
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image || status === "uploading") return;

    setStatus("uploading");
    setErrorMessage("");
    try {
      const imageUrl = await uploadToCloudinary(image);
      if (!imageUrl) throw new Error("Image upload failed. Please try again.");

      await api.post("/posts", { caption: caption.trim(), location: location.trim(), imageUrl });
      setStatus("success");
      window.setTimeout(() => {
        if (onUploadSuccess) {
          onUploadSuccess();
          onClose?.();
        } else {
          onClose?.();
          router.push("/feed");
        }
      }, 1100);
    } catch (error) {
      console.error("Post upload failed:", error);
      setStatus("idle");
      setErrorMessage(error.response?.data?.message || error.message || "Could not share your post. Please try again.");
    }
  };

  if (status === "success") {
    return (
      <div className="flex min-h-[360px] w-full max-w-xl items-center justify-center rounded-3xl border border-default bg-surface p-8 text-center shadow-xl">
        <div className="animate-in fade-in zoom-in duration-300">
          <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-secondary/10 text-secondary"><Check className="h-8 w-8" /></div>
          <h2 className="text-2xl font-extrabold text-primary">Post shared</h2>
          <p className="mt-2 text-sm text-muted">Your travel moment is now in the feed.</p>
        </div>
      </div>
    );
  }

  return (
    <section className="w-full max-w-xl overflow-hidden rounded-3xl border border-default bg-surface shadow-2xl">
      <header className="flex items-center justify-between border-b border-default px-5 py-4 sm:px-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-secondary">Photo post</p>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-primary">Share a moment</h1>
        </div>
        {onClose && <button type="button" onClick={onClose} className="rounded-full p-2 text-muted transition hover:bg-subtle hover:text-primary" aria-label="Close post editor"><X className="h-5 w-5" /></button>}
      </header>

      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
        <label
          htmlFor="post-image"
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleImageSelect(e.dataTransfer.files?.[0]); }}
          className={`group relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed bg-subtle transition focus-within:ring-2 focus-within:ring-brand/30 ${isDragging ? "border-brand bg-brand/5" : "border-default hover:border-brand/50"}`}
        >
          {preview ? (
            <>
              <img src={preview} alt="Selected post preview" className="h-full w-full object-cover" />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full photo-glass-dark px-3 py-2 text-xs font-bold"><ImagePlus className="h-4 w-4" /> Change photo</span>
            </>
          ) : (
            <span className="flex flex-col items-center px-6 text-center">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand transition-transform group-hover:-translate-y-1"><ImagePlus className="h-7 w-7" /></span>
              <span className="font-bold text-primary">Drop your photo here</span>
              <span className="mt-1 text-xs text-muted">or click to browse · JPG, PNG, WebP up to 12 MB</span>
            </span>
          )}
          <input id="post-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => handleImageSelect(e.target.files?.[0])} />
        </label>

        <div className="space-y-4">
          <div>
            <textarea
              className="min-h-24 w-full resize-y rounded-xl border border-default bg-subtle px-4 py-3 text-sm text-primary outline-none transition placeholder:text-muted focus:border-brand/60 focus:ring-2 focus:ring-brand/10"
              placeholder="Write a caption about this moment…"
              value={caption}
              maxLength={2200}
              onChange={(e) => setCaption(e.target.value)}
              disabled={status === "uploading"}
            />
            <div className="mt-1 text-right text-[10px] text-muted">{caption.length}/2200</div>
          </div>
          <div className="relative">
            <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
            <input
              className="w-full rounded-xl border border-default bg-subtle py-3 pl-10 pr-4 text-sm text-primary outline-none transition placeholder:text-muted focus:border-secondary/60 focus:ring-2 focus:ring-secondary/10"
              placeholder="Add a location"
              value={location}
              maxLength={120}
              onChange={(e) => setLocation(e.target.value)}
              disabled={status === "uploading"}
            />
          </div>
        </div>

        {errorMessage && <p role="alert" className="rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-sm text-brand">{errorMessage}</p>}

        <button
          type="submit"
          disabled={status === "uploading" || !image}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3.5 font-bold text-brand-ink shadow-md shadow-brand/15 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "uploading" ? <><Loader2 className="h-5 w-5 animate-spin" /> Uploading your photo…</> : <><ArrowUp className="h-4 w-4" /> Share post</>}
        </button>
      </form>
    </section>
  );
}
