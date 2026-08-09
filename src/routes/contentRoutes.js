import express from "express";
import * as ctrl from "../controllers/contentController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", ctrl.getContent);
router.get("/resolve", protectAdmin, ctrl.resolveContentPreview);
router.post("/", protectAdmin, ctrl.createContent);
router.put("/:id", protectAdmin, ctrl.updateContent);
router.delete("/:id", protectAdmin, ctrl.deleteContent);

export default router;
