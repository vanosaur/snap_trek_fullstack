import express from "express";
import { getAllPosts } from "../controllers/postController.js";
import { optionalAuth } from "../middlewares/authMiddleware.js";

const router = express.Router();
router.get("/", optionalAuth, getAllPosts);

export default router;
