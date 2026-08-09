import express from "express";
import * as ctrl from "../controllers/activityLogController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();
router.use(protectAdmin);
router.get("/", ctrl.getActivityLogs);

export default router;
