import express from "express";
import { createPost, deletePost, getAllPosts, togglePostLike } from "../controllers/postController.js";
import { optionalAuth, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.get("/", optionalAuth, getAllPosts);
router.post("/", protect, createPost);
router.post("/:id/like", protect, togglePostLike);
router.delete("/:id", protect, deletePost);

export default router;
