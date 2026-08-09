import express from "express";
import * as ctrl from "../controllers/portfolioController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", ctrl.getPortfolio);
router.get("/:id", ctrl.getPortfolioItem);
router.post("/", protectAdmin, ctrl.createPortfolioItem);
router.put("/:id", protectAdmin, ctrl.updatePortfolioItem);
router.delete("/:id", protectAdmin, ctrl.deletePortfolioItem);

export default router;
