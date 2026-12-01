"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import StoriesBar from "./StoriesBar";
import PostCardDesktop from "./PostCardDesktop";
import UploadPost from "./UploadPost";
import { Camera, Plus, X } from "lucide-react";
import api from "../utils/api";
import Logo from "./Logo";

export default function HomeFeedDesktop() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [feedError, setFeedError] = useState("");
  const feedRef = useRef(null);
  const sentinelRef = useRef(null);
  const loadingRef = useRef(false);
  const cursorRef = useRef(null);

  const fetchPosts = useCallback(async (reset = false) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setFeedError("");
    reset ? setLoading(true) : setLoadingMore(true);
    try {
      const cursor = reset ? null : cursorRef.current;
      const { data } = await api.get("/posts", { params: { limit: 10, ...(cursor ? { cursor } : {}) } });
      const page = Array.isArray(data.posts) ? data.posts : [];
      setPosts((previous) => reset ? page : [...previous, ...page.filter((item) => !previous.some((post) => post.id === item.id))]);
      cursorRef.current = data.nextCursor || null;
      setNextCursor(data.nextCursor || null);
    } catch (error) {
      setFeedError(error.response?.data?.message || "Could not load the feed. Try again.");
      console.error("Post feed request failed:", error);
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => { fetchPosts(true); }, [fetchPosts]);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || !feedRef.current) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting) && cursorRef.current && !loadingRef.current) fetchPosts();
    }, { root: null, rootMargin: "500px 0px", threshold: 0 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchPosts, nextCursor]);

  return (
    <div ref={feedRef} className="w-full h-full overflow-y-auto no-scrollbar relative">
      <div className="lg:hidden sticky top-0 z-30 bg-canvas/85 backdrop-blur-xl border-b border-default">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Logo className="w-9 h-9" mobile />
            <h1 className="text-xl font-bold text-gradient tracking-tight">SnapTrek</h1>
          </div>
          <button onClick={() => setIsUploadOpen(true)} className="w-9 h-9 rounded-full bg-brand flex items-center justify-center text-brand-ink shadow-lg shadow-teal-500/20 active:scale-90 transition-transform" aria-label="Create post">
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-3 pt-3 pb-24 sm:px-6 sm:pt-5 lg:px-8 lg:pb-10">
        <div className="mb-5 sm:mb-8"><StoriesBar /></div>
        <div className="space-y-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4"><div className="w-12 h-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" /><p className="text-muted">Loading your feed...</p></div>
          ) : posts.length ? (
            posts.map((post) => <PostCardDesktop key={post.id} post={post} />)
          ) : (
            <div className="text-center py-20 glass-panel border-default p-10 rounded-3xl"><Camera className="w-12 h-12 text-muted mx-auto mb-4" /><h3 className="text-xl font-semibold text-primary">No Posts Yet</h3><p className="text-muted mt-2">Be the first to share your adventure!</p></div>
          )}
          {feedError && <div className="text-center text-brand py-4"><p>{feedError}</p><button onClick={() => fetchPosts(posts.length === 0)} className="mt-2 underline">Retry</button></div>}
          {!loading && <div ref={sentinelRef} aria-hidden="true" className="h-2" />}
          {loadingMore && <p className="text-center text-muted py-4">Loading more adventures…</p>}
          {!loading && !nextCursor && posts.length > 0 && <p className="text-center text-muted py-6">You’re all caught up.</p>}
        </div>
      </div>

      {isUploadOpen && (
        <div className="fixed inset-0 z-50 bg-canvas/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg">
            <button onClick={() => setIsUploadOpen(false)} className="absolute top-4 right-4 z-[60] text-primary bg-canvas/50 p-2 rounded-full hover:bg-canvas/70 transition" aria-label="Close upload"><X size={20} /></button>
            <UploadPost onClose={() => setIsUploadOpen(false)} onUploadSuccess={() => { cursorRef.current = null; setNextCursor(null); fetchPosts(true); setIsUploadOpen(false); }} />
          </div>
        </div>
      )}
    </div>
  );
}
