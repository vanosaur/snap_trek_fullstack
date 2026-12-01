"use client";

import { useEffect, useState } from "react";
import { Camera, Check, Clock3, ImagePlus, Loader2, MapPin, X } from "lucide-react";
import api from "../utils/api";
import { uploadToCloudinary } from "../lib/uploadToCloudinary";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function UploadStory({ onUploadSuccess, onClose }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");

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
      setErrorMessage("Choose an image smaller than 10 MB.");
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
      const res = await api.post("/stories", { imageUrl });
      if (res.status !== 201) throw new Error("Your story could not be shared.");
      setStatus("success");
      window.setTimeout(() => {
        onUploadSuccess?.();
        onClose?.();
      }, 1000);
    } catch (error) {
      console.error("Story upload failed:", error);
      setStatus("idle");
      setErrorMessage(error.response?.data?.message || error.message || "Could not share your story. Please try again.");
    }
  };

  if (status === "success") {
    return (
      <section className="w-full max-w-sm rounded-3xl border border-default bg-surface p-8 text-center shadow-2xl">
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-secondary/10 text-secondary"><Check className="h-8 w-8" /></div>
        <h2 className="text-2xl font-extrabold text-primary">Story shared</h2>
        <p className="mt-2 text-sm text-muted">Your story is live for the next 24 hours.</p>
      </section>
    );
  }

  return (
    <section className="w-full max-w-sm overflow-hidden rounded-3xl border border-default bg-surface shadow-2xl">
      <header className="flex items-center justify-between border-b border-default px-5 py-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-brand"><Clock3 className="h-3.5 w-3.5" /> 24-hour story</div>
          <h1 className="mt-1 text-xl font-extrabold tracking-tight text-primary">Add to your story</h1>
        </div>
        {onClose && <button type="button" onClick={onClose} className="rounded-full p-2 text-muted transition hover:bg-subtle hover:text-primary" aria-label="Close story editor"><X className="h-5 w-5" /></button>}
      </header>

      <form onSubmit={handleSubmit} className="space-y-4 p-5">
        <label htmlFor="story-image" className="group relative mx-auto block aspect-[9/14] w-full max-w-[280px] cursor-pointer overflow-hidden rounded-[26px] border-2 border-dashed border-default bg-subtle transition hover:border-brand/50 focus-within:ring-2 focus-within:ring-brand/30">
          {preview ? (
            <>
              <img src={preview} alt="Selected story preview" className="h-full w-full object-cover" />
              <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full photo-glass-dark px-3 py-2 text-xs font-bold"><ImagePlus className="h-4 w-4" /> Change photo</span>
            </>
          ) : (
            <span className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand transition-transform group-hover:-translate-y-1"><Camera className="h-7 w-7" /></span>
              <span className="font-bold text-primary">Capture the moment</span>
              <span className="mt-1 text-xs leading-5 text-muted">Choose a portrait photo for your story</span>
            </span>
          )}
          <input id="story-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => handleImageSelect(e.target.files?.[0])} />
        </label>

        <p className="flex items-center justify-center gap-1.5 text-xs text-muted"><MapPin className="h-3.5 w-3.5 text-secondary" /> Your followers can discover your moment</p>
        {errorMessage && <p role="alert" className="rounded-xl border border-brand/20 bg-brand/5 px-3 py-2.5 text-sm text-brand">{errorMessage}</p>}

        <div className="flex gap-3">
          {onClose && <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-default bg-surface px-4 py-3 text-sm font-semibold text-primary transition hover:bg-subtle">Cancel</button>}
          <button type="submit" disabled={!image || status === "uploading"} className="flex-[1.5] inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-bold text-brand-ink shadow-md shadow-brand/15 transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50">
            {status === "uploading" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sharing…</> : <><ImagePlus className="h-4 w-4" /> Share story</>}
          </button>
        </div>
      </form>
    </section>
  );
}
