import express from "express";
import * as ctrl from "../controllers/notificationController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();
router.use(protectAdmin);

router.get("/", ctrl.getNotifications);
router.put("/:id/read", ctrl.markAsRead);
router.put("/read-all", ctrl.markAllAsRead);
router.delete("/:id", ctrl.deleteNotification);

export default router;
