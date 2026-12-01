"use client";

import { Heart, MessageCircle, Bookmark, Send, MoreHorizontal, Share2 } from "lucide-react";
import { useState } from "react";
import api from "../utils/api";

export default function PostCardDesktop({ post }) {
  const [liked, setLiked] = useState(Boolean(post.liked));
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes || 0);
  const [likePending, setLikePending] = useState(false);

  /* -------------------------------
     Fix fields coming from backend
  --------------------------------*/
  const username = post.author?.name || "Unknown User";
  const userHandle = post.author?.username || username.replace(/\s+/g, '').toLowerCase();
  const avatar = post.author?.avatar || "/avatar-default.png";
  const imageUrl = post.imageUrl;
  const caption = post.caption || "";
  const location = post.location || "Unknown location";

  // Format Time
  const date = new Date(post.createdAt);
  const timeAgo = (() => {
      const seconds = Math.floor((new Date() - date) / 1000);
      let interval = seconds / 31536000;
      if (interval > 1) return Math.floor(interval) + "y ago";
      interval = seconds / 2592000;
      if (interval > 1) return Math.floor(interval) + "mo ago";
      interval = seconds / 86400;
      if (interval > 1) return Math.floor(interval) + "d ago";
      interval = seconds / 3600;
      if (interval > 1) return Math.floor(interval) + "h ago";
      interval = seconds / 60;
      if (interval > 1) return Math.floor(interval) + "m ago";
      return Math.floor(seconds) + "s ago";
  })();

  const handleLike = async () => {
    if (likePending) return;
    const priorLiked = liked;
    const priorCount = likesCount;
    setLiked(!priorLiked);
    setLikesCount(Math.max(0, priorCount + (priorLiked ? -1 : 1)));
    setLikePending(true);
    try {
      const { data } = await api.post(`/posts/${post.id}/like`);
      setLiked(data.liked);
      setLikesCount(data.likes);
    } catch (error) {
      setLiked(priorLiked);
      setLikesCount(priorCount);
      console.error("Could not update post like:", error.response?.data?.message || error.message);
    } finally {
      setLikePending(false);
    }
  };

  return (
    <article className="glass-card mb-6 sm:mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 sm:px-5 sm:py-4">
        <div className="w-10 h-10 sm:w-12 sm:h-12 shrink-0 p-[2px] rounded-full story-ring">
            <img
            src={avatar}
            alt={username}
            className="w-full h-full rounded-full object-cover border-2 border-canvas"
            />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
             <div className="text-sm sm:text-base font-bold text-primary truncate">{username}</div>
             <div className="text-xs text-muted font-medium truncate max-w-[120px] sm:max-w-none">@{userHandle}</div>
             <div className="w-1 h-1 shrink-0 bg-muted rounded-full" />
             <div className="text-xs shrink-0 text-muted">{timeAgo}</div>
          </div>
          <div className="text-xs text-secondary font-medium flex items-center gap-1 truncate">
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            <span className="truncate">{location}</span>
          </div>
        </div>
        <button className="text-muted shrink-0 p-2 hover:text-primary hover:bg-subtle rounded-full transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Image */}
      <div className="w-full bg-canvas/50 relative group">
        <div className="relative w-full aspect-square overflow-hidden bg-surface border-y border-default">
          <img
            src={imageUrl}
            alt={caption}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {/* Heart overlay on like (optional, implementing simple overlay for now) */}
          <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300 ${liked ? "opacity-0" : "opacity-0"}`}>
             <Heart size={80} className="text-white fill-white drop-shadow-2xl" />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-5 py-4">
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
                <button
                    onClick={handleLike}
                    disabled={likePending}
                    className="p-2.5 rounded-full hover:bg-subtle transition-all active:scale-90 group"
                >
                    <Heart
                    className={`w-7 h-7 transition-colors duration-300 ${
                        liked ? "text-brand fill-brand" : "text-primary group-hover:text-brand"
                    }`}
                    />
                </button>

                <button className="p-2.5 rounded-full hover:bg-subtle transition-all active:scale-90 group">
                    <MessageCircle className="w-7 h-7 text-primary group-hover:text-secondary transition-colors" />
                </button>

                <button className="p-2.5 rounded-full hover:bg-subtle transition-all active:scale-90 group">
                    <Send className="w-7 h-7 text-primary group-hover:text-secondary transition-colors -rotate-45 translate-x-0.5" />
                </button>
            </div>

            <button
                onClick={() => setSaved(!saved)}
                className="p-2.5 rounded-full hover:bg-subtle transition-all active:scale-90 group"
            >
                <Bookmark
                className={`w-7 h-7 transition-colors duration-300 ${
                    saved ? "text-brand fill-brand" : "text-primary group-hover:text-brand"
                }`}
                />
            </button>
        </div>

        {/* Likes Count */}
        <div className="font-bold text-primary text-sm mb-2 px-1">
           {likesCount.toLocaleString()} likes
        </div>

        {/* Caption */}
        <div className="text-sm text-muted px-1 leading-relaxed">
          <span className="font-bold text-primary mr-2 hover:underline cursor-pointer">
            {username}
          </span>
          {caption}
        </div>

        {/* View Comments */}
        <button className="text-muted text-sm mt-2 px-1 hover:text-muted transition-colors">
            View all comments
        </button>

        {/* Add Comment */}
        <div className="mt-4 flex items-center gap-3 border-t border-default pt-4">
             <div className="w-7 h-7 rounded-full story-ring p-[1px]">
                 <div className="w-full h-full rounded-full bg-canvas" />
             </div>
             <input
                type="text"
                placeholder="Add a comment..."
                className="bg-transparent text-sm w-full focus:outline-none text-primary placeholder:text-muted"
             />
             <button className="text-secondary text-sm font-bold opacity-0 hover:opacity-100 transition-opacity">Post</button>
        </div>
      </div>
    </article>
  );
}
