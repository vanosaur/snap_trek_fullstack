import express from "express";
const router = express.Router();

import { protect } from "../middlewares/authMiddleware.js";
import { toggleFollow, getUserProfile, getFollowers, getFollowing, searchUsers } from "../controllers/userController.js";

router.get("/", protect, searchUsers);

// GET /api/users/:id
router.get("/:id", protect, getUserProfile);

// POST /api/users/:id/follow
router.post("/:id/follow", protect, toggleFollow);

// GET /api/users/:id/followers
router.get("/:id/followers", protect, getFollowers);

// GET /api/users/:id/following
router.get("/:id/following", protect, getFollowing);

export default router;
