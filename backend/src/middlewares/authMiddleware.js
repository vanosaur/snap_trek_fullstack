import jwt from "jsonwebtoken";

export const AUTH_COOKIE = "snaptrek_session";

export function getTokenFromRequest(req) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7).trim();
  const cookieHeader = req.headers.cookie || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${AUTH_COOKIE}=`));
  if (!cookie) return null;
  try { return decodeURIComponent(cookie.slice(AUTH_COOKIE.length + 1)); } catch { return null; }
}

export function optionalAuth(req, _res, next) {
  const token = getTokenFromRequest(req);
  if (token && process.env.JWT_SECRET) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      // Public reads remain available if an expired optional session is sent.
    }
  }
  next();
}

export const protect = (req, res, next) => {
  const token = getTokenFromRequest(req);
  if (!token) return res.status(401).json({ message: "Authentication required" });
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ message: "Authentication is not securely configured" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!Number.isInteger(decoded.id)) throw new Error("Invalid user claim");
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired session" });
  }
};
