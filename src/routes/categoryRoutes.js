import express from "express";
import * as ctrl from "../controllers/categoryController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", ctrl.getCategories);
router.get("/:slug", ctrl.getCategory);
router.post("/", protectAdmin, ctrl.createCategory);
router.put("/:id", protectAdmin, ctrl.updateCategory);
router.delete("/:id", protectAdmin, ctrl.deleteCategory);

export default router;
