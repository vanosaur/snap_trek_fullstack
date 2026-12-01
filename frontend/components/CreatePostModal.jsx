"use client";

import UploadPost from "./UploadPost";

export default function CreatePostModal({ isOpen, onClose, onUploadSuccess }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4">
      <button type="button" className="absolute inset-0 bg-canvas/80 backdrop-blur-sm" onClick={onClose} aria-label="Close post editor" />
      <div className="relative z-10 w-full max-w-xl">
        <UploadPost onClose={onClose} onUploadSuccess={onUploadSuccess} />
      </div>
    </div>
  );
}
