import express from "express";
import * as ctrl from "../controllers/settingsController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", ctrl.getSettings);
router.put("/", protectAdmin, ctrl.updateSettings);

router.get("/shipping", ctrl.getShippingZones);
router.post("/shipping", protectAdmin, ctrl.upsertShippingZone);
router.delete("/shipping/:id", protectAdmin, ctrl.deleteShippingZone);

export default router;
