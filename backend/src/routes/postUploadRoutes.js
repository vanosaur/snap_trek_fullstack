import express from "express";
import { createPost, deletePost, getAllPosts } from "../controllers/postController.js";
import { optionalAuth, protect } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.get("/", optionalAuth, getAllPosts);
router.post("/", protect, createPost);
router.delete("/:id", protect, deletePost);

export default router;
