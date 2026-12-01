import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { AUTH_COOKIE } from "../middlewares/authMiddleware.js";

const SESSION_MS = 12 * 60 * 60 * 1000;
const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: SESSION_MS,
  path: "/",
});

function createSession(res, userId) {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("JWT_SECRET must contain at least 32 characters");
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "12h" });
  res.cookie(AUTH_COOKIE, token, cookieOptions());
}

const publicUser = (user) => ({ id: user.id, name: user.name, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio });

export const signup = async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 80) : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Enter a valid name and email, and a password between 8 and 128 characters" });
  }

  try {
    const user = await prisma.user.create({ data: { name, email, password: await bcrypt.hash(password, 12) } });
    createSession(res, user.id);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ message: "Email already registered" });
    console.error("Signup failed:", error.message);
    return res.status(500).json({ message: "Could not create the account" });
  }
};

export const login = async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    createSession(res, user.id);
    return res.json({ user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Could not sign in" });
  }
};

export const logout = (_req, res) => {
  res.clearCookie(AUTH_COOKIE, { ...cookieOptions(), maxAge: undefined });
  return res.status(204).end();
};

export const updateProfile = async (req, res) => {
  const data = {};
  for (const field of ["name", "username", "bio", "avatar"]) {
    if (Object.hasOwn(req.body || {}, field)) {
      const value = req.body[field];
      if (value !== null && typeof value !== "string") return res.status(400).json({ message: `${field} must be text` });
      data[field] = typeof value === "string" ? value.trim().slice(0, field === "bio" ? 500 : 120) : null;
    }
  }
  if (data.username) data.username = data.username.replace(/^@/, "").toLowerCase();
  if (!Object.keys(data).length) return res.status(400).json({ message: "No profile changes were provided" });
  try {
    const user = await prisma.user.update({ where: { id: req.user.id }, data });
    return res.json(publicUser(user));
  } catch (error) {
    if (error.code === "P2002") return res.status(409).json({ message: "That username is already taken" });
    console.error("Profile update failed:", error.message);
    return res.status(500).json({ message: "Could not update profile" });
  }
};

export const profile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, name: true, username: true, email: true, avatar: true, bio: true, createdAt: true,
        posts: { orderBy: { createdAt: "desc" }, include: { _count: { select: { likes: true } } } },
        reels: { orderBy: { id: "desc" } },
        savedReels: { include: { reel: true }, orderBy: { createdAt: "desc" } },
        reelLikes: true,
        _count: { select: { followers: true, following: true, posts: true } },
      },
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    const { _count, ...safeUser } = user;
    return res.json({
      ...safeUser,
      username: user.username || user.email.split("@")[0],
      avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "User")}&background=0D9488&color=fff`,
      bio: user.bio || "",
      followers: _count.followers,
      following: _count.following,
      postCount: _count.posts,
    });
  } catch (error) {
    console.error("Profile fetch failed:", error.message);
    return res.status(500).json({ message: "Could not load profile" });
  }
};
