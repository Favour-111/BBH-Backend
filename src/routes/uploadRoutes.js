import express from "express";
import { upload } from "../middleware/upload.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protectAdmin, upload.array("files", 10), (req, res) => {
  const files = (req.files || []).map((f) => ({
    url: `/uploads/${f.filename}`,
    name: f.originalname,
    type: f.mimetype.startsWith("video") ? "video" : "image",
  }));
  res.status(201).json({ success: true, files });
});

export default router;
