"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, Loader2, CheckCircle, X, Image as ImageIcon, Sparkles } from "lucide-react";
import api from "../utils/api";
import { uploadToCloudinary } from "../lib/uploadToCloudinary";

export default function UploadStory({ onUploadSuccess, onClose }) {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle");
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleImageSelect = (file) => {
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return;

    setStatus("uploading");

    try {
      const imageUrl = await uploadToCloudinary(image);

      const res = await api.post("/stories", {
        imageUrl,
      });

      if (res.status === 201) {
        setStatus("success");
        setTimeout(() => {
          if (onUploadSuccess) onUploadSuccess();
          if (onClose) onClose();
        }, 1500);
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error(error);
      setStatus("idle");
      alert("Error uploading story");
    }
  };

  if (status === "success") {
    return (
      <div className="w-full max-w-md backdrop-blur-3xl bg-subtle border border-default p-12 rounded-[40px] shadow-2xl text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-brand rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-teal-500/20">
          <CheckCircle className="w-12 h-12 text-brand-ink" />
        </div>
        <h2 className="text-3xl font-bold text-primary mb-2">Story Live!</h2>
        <p className="text-muted">Your adventure is now shared with the world.</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md backdrop-blur-3xl bg-subtle border border-default p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute -top-24 -left-20 w-60 h-60 bg-brand/10 rounded-full blur-[80px]" />
      <div className="absolute -bottom-24 -right-20 w-60 h-60 bg-secondary/10 rounded-full blur-[80px]" />

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-brand rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Sparkles className="w-5 h-5 text-brand-ink" />
          </div>
          <h1 className="text-2xl font-bold text-primary tracking-tight">Add to Story</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div
            onClick={() => fileInputRef.current.click()}
            className="group relative aspect-[9/16] w-full max-w-[280px] mx-auto rounded-[32px] overflow-hidden cursor-pointer bg-subtle border-2 border-dashed border-default hover:border-teal-500/50 transition-all duration-500 ease-out hover:scale-[1.02]"
          >
            {preview ? (
              <img src={preview} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-muted group-hover:text-secondary transition-colors duration-300">
                <div className="w-16 h-16 rounded-3xl bg-subtle border border-default flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform duration-500">
                  <Camera className="w-8 h-8" />
                </div>
                <span className="text-sm font-medium">Capture the moment</span>
                <span className="text-xs opacity-50 mt-1">Tap to select media</span>
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => handleImageSelect(e.target.files[0])}
            />
          </div>

          <div className="flex gap-4">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-4 px-6 rounded-2xl bg-subtle border border-default text-primary font-semibold hover:bg-subtle transition-all"
              >
                Discard
              </button>
            )}
            <button
              disabled={!image || status === "uploading"}
              className="flex-[2] relative group overflow-hidden py-4 px-6 rounded-2xl bg-brand text-brand-ink font-bold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 shadow-xl shadow-teal-500/20"
            >
              <div className="absolute inset-0 bg-subtle translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <div className="relative flex items-center justify-center gap-2">
                {status === "uploading" ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Sharing...</span>
                  </>
                ) : (
                  <span>Share with Friends</span>
                )}
              </div>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
