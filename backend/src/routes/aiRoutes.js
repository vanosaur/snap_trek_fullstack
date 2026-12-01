import express from "express";
import { generateItinerary, aiSearch, listTravelPlans, deleteTravelPlan } from "../controllers/aiController.js";
import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();
const usageByUser = new Map();
const WINDOW_MS = 60_000;
const LIMIT = 12;

function limitAiUsage(req, res, next) {
  const now = Date.now();
  const key = String(req.user.id);
  const entry = usageByUser.get(key);
  if (!entry || now - entry.startedAt >= WINDOW_MS) {
    usageByUser.set(key, { startedAt: now, count: 1 });
    if (usageByUser.size > 10_000) {
      for (const [userId, usage] of usageByUser) if (now - usage.startedAt >= WINDOW_MS) usageByUser.delete(userId);
    }
    return next();
  }
  if (entry.count >= LIMIT) return res.status(429).json({ error: "AI request limit reached. Try again in a minute." });
  entry.count += 1;
  return next();
}

// Only authenticated users can use the AI generator (to prevent API abuse)
router.post("/generate-itinerary", protect, limitAiUsage, generateItinerary);
router.post("/search", protect, limitAiUsage, aiSearch);
router.get("/plans", protect, listTravelPlans);
router.delete("/plans/:id", protect, deleteTravelPlan);

export default router;
