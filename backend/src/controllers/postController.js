import prisma from "../lib/prisma.js";

const isHttpUrl = (value) => {
  try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; }
};

export const createPost = async (req, res) => {
  const { imageUrl, caption, location, itinerary } = req.body || {};
  if (typeof imageUrl !== "string" || !isHttpUrl(imageUrl)) return res.status(400).json({ message: "A valid image URL is required" });
  if (caption != null && (typeof caption !== "string" || caption.length > 2200)) return res.status(400).json({ message: "Caption must be under 2200 characters" });
  if (location != null && (typeof location !== "string" || location.length > 160)) return res.status(400).json({ message: "Location must be under 160 characters" });
  try {
    const post = await prisma.post.create({
      data: { imageUrl, caption: caption || null, location: location || null, itinerary: itinerary ?? undefined, authorId: req.user.id },
      include: { author: { select: { id: true, name: true, username: true, avatar: true } }, _count: { select: { likes: true } } },
    });
    return res.status(201).json({ ...post, likes: post._count.likes, liked: false });
  } catch (error) {
    console.error("Post creation failed:", error.message);
    return res.status(500).json({ message: "Could not create post" });
  }
};

export const getAllPosts = async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(requestedLimit) ? Math.max(1, Math.min(requestedLimit, 50)) : 10;
  const cursorId = req.query.cursor ? Number.parseInt(req.query.cursor, 10) : null;
  if (req.query.cursor && (!Number.isSafeInteger(cursorId) || cursorId <= 0)) return res.status(400).json({ message: "Invalid feed cursor" });

  try {
    const rows = await prisma.post.findMany({
      take: limit + 1,
      ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        author: { select: { id: true, name: true, username: true, avatar: true } },
        _count: { select: { likes: true } },
        ...(req.user ? { likes: { where: { userId: req.user.id }, select: { id: true } } } : {}),
      },
    });
    const hasMore = rows.length > limit;
    const posts = rows.slice(0, limit).map(({ _count, likes: userLikes = [], ...post }) => ({
      ...post,
      likes: _count.likes,
      liked: userLikes.length > 0,
    }));
    return res.json({ posts, nextCursor: hasMore ? String(posts[posts.length - 1].id) : null });
  } catch (error) {
    console.error("Post feed failed:", error.message);
    return res.status(500).json({ message: "Could not load the feed" });
  }
};

export const togglePostLike = async (req, res) => {
  const postId = Number.parseInt(req.params.id, 10);
  if (!Number.isSafeInteger(postId) || postId <= 0) return res.status(400).json({ message: "Invalid post" });
  try {
    const result = await prisma.$transaction(async (tx) => {
      const post = await tx.post.findUnique({ where: { id: postId }, select: { id: true } });
      if (!post) return null;
      const existing = await tx.postLike.findUnique({ where: { userId_postId: { userId: req.user.id, postId } } });
      if (existing) await tx.postLike.delete({ where: { id: existing.id } });
      else await tx.postLike.create({ data: { userId: req.user.id, postId } });
      const count = await tx.postLike.count({ where: { postId } });
      return { liked: !existing, likes: count };
    });
    if (!result) return res.status(404).json({ message: "Post not found" });
    return res.json(result);
  } catch (error) {
    console.error("Post like failed:", error.message);
    return res.status(500).json({ message: "Could not update like" });
  }
};

export const deletePost = async (req, res) => {
  const postId = Number.parseInt(req.params.id, 10);
  if (!Number.isSafeInteger(postId) || postId <= 0) return res.status(400).json({ message: "Invalid post" });
  try {
    const result = await prisma.post.deleteMany({ where: { id: postId, authorId: req.user.id } });
    if (!result.count) return res.status(404).json({ message: "Post not found" });
    return res.json({ message: "Post deleted" });
  } catch (error) {
    console.error("Post deletion failed:", error.message);
    return res.status(500).json({ message: "Could not delete post" });
  }
};
