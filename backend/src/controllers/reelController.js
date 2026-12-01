import prisma from "../lib/prisma.js";
import { fixBigInt } from "../utils/serialization.js";

export const getReels = async (req, res) => {
  const { place, maxPrice, minRating, duration, cursor } = req.query;
  const parsedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(parsedLimit) ? Math.max(1, Math.min(parsedLimit, 30)) : 8;
  if (cursor && !/^\d+$/.test(String(cursor))) return res.status(400).json({ error: "Invalid reel cursor" });
  const where = {};
  if (typeof place === "string" && place.trim()) {
    const value = place.trim().slice(0, 100);
    where.OR = [{ place: { contains: value, mode: "insensitive" } }, { title: { contains: value, mode: "insensitive" } }];
  }
  if (maxPrice !== undefined) {
    const price = Number(maxPrice);
    if (!Number.isFinite(price) || price < 0) return res.status(400).json({ error: "Invalid maximum price" });
    where.price = { lte: price };
  }
  if (minRating !== undefined) {
    const rating = Number(minRating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) return res.status(400).json({ error: "Invalid minimum rating" });
    where.rating = { gte: rating };
  }
  if (typeof duration === "string" && duration.trim()) where.duration = { contains: duration.trim().slice(0, 40), mode: "insensitive" };

  try {
    const rows = await prisma.reel.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { cursor: { id: BigInt(cursor) }, skip: 1 } : {}),
      orderBy: { id: "desc" },
      include: {
        author: {
          select: {
            id: true, name: true, username: true, avatar: true,
            followers: { where: { followerId: req.user.id }, select: { id: true } },
          },
        },
        _count: { select: { likes: true } },
        likes: { where: { userId: req.user.id }, select: { id: true } },
        savedBy: { where: { userId: req.user.id }, select: { id: true } },
      },
    });
    const hasMore = rows.length > limit;
    const reels = rows.slice(0, limit).map(({ _count, likes, savedBy, author, ...reel }) => ({
      ...reel,
      likes: _count.likes,
      liked: likes.length > 0,
      saved: savedBy.length > 0,
      author: author ? { id: author.id, name: author.name, username: author.username, avatar: author.avatar, isFollowing: author.followers.length > 0 } : null,
    }));
    return res.json({ reels: fixBigInt(reels), nextCursor: hasMore ? rows[limit - 1].id.toString() : null });
  } catch (error) {
    console.error("Reel feed failed:", error.message);
    return res.status(500).json({ error: "Could not load reels" });
  }
};
