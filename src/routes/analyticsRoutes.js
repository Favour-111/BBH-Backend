import express from "express";
import * as ctrl from "../controllers/analyticsController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();
router.use(protectAdmin);

router.get("/dashboard", ctrl.getDashboardStats);
router.get("/", ctrl.getAnalytics);

export default router;
