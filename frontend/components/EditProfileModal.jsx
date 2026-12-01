"use client";

import { useState, useRef } from "react";
import { X, Camera, Loader2 } from "lucide-react";
import api from "../utils/api";
import { uploadToCloudinary } from "../lib/uploadToCloudinary";

export default function EditProfileModal({ user, onClose, onUpdateSuccess }) {
  const [name, setName] = useState(user.name || "");
  const [username, setUsername] = useState(user.username || "");
  const [bio, setBio] = useState(user.bio || "");
  const [avatar, setAvatar] = useState(user.avatar || "");

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef(null);

  // Cloudinary Upload Logic (Reused)
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setAvatar(url);
    } catch (err) {
      console.error("Upload failed", err);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await api.put("/auth/profile", {
        name,
        username,
        bio,
        avatar,
      });

      onUpdateSuccess(res.data); // Update the parent state
      onClose();
    } catch (err) {
      console.error("Update failed", err);
      alert("Failed to update profile. Server might be unreachable.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface border border-default rounded-2xl overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-200">

        {/* Header */}
        <div className="p-4 border-b border-default flex justify-between items-center">
            <h2 className="text-lg font-bold text-primary">Edit Profile</h2>
            <button onClick={onClose} className="p-2 hover:bg-subtle rounded-full transition text-primary/50 hover:text-primary">
                <X size={20} />
            </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">

            {/* Avatar Section */}
            <div className="flex flex-col items-center">
                <div
                    className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-default cursor-pointer group"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <img src={avatar || "https://ui-avatars.com/api/?name=User"} alt="Avatar" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-canvas/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                         <Camera className="text-primary" size={24} />
                    </div>
                    {uploading && (
                        <div className="absolute inset-0 bg-canvas/60 flex items-center justify-center">
                            <Loader2 className="animate-spin text-primary" />
                        </div>
                    )}
                </div>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-3 text-secondary text-sm font-semibold hover:text-secondary">
                    Change Profile Photo
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </div>

            {/* Inputs */}
            <div className="space-y-4">
                <div>
                   <label className="text-xs font-semibold text-primary/50 uppercase tracking-wider mb-1 block">Name</label>
                   <input
                      className="w-full bg-subtle border border-default rounded-lg p-3 text-primary focus:ring-2 focus:ring-secondary outline-none transition"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                   />
                </div>
                <div>
                   <label className="text-xs font-semibold text-primary/50 uppercase tracking-wider mb-1 block">Username</label>
                   <input
                      className="w-full bg-subtle border border-default rounded-lg p-3 text-primary focus:ring-2 focus:ring-secondary outline-none transition"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                   />
                </div>
                <div>
                   <label className="text-xs font-semibold text-primary/50 uppercase tracking-wider mb-1 block">Bio</label>
                   <textarea
                      className="w-full bg-subtle border border-default rounded-lg p-3 text-primary focus:ring-2 focus:ring-secondary outline-none transition resize-none h-24"
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Write a little bit about yourself..."
                   />
                </div>
            </div>

            {/* Actions */}
            <button
                type="submit"
                disabled={saving || uploading}
                className="w-full py-3 bg-brand hover:bg-brand-hover text-brand-ink font-bold rounded-xl transition flex items-center justify-center gap-2"
            >
                {saving ? <Loader2 className="animate-spin" /> : "Save Changes"}
            </button>
        </form>

      </div>
    </div>
  );
}
