import express from "express";
import * as ctrl from "../controllers/couponController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/validate", ctrl.validateCoupon);
router.get("/", protectAdmin, ctrl.getCoupons);
router.post("/", protectAdmin, ctrl.createCoupon);
router.put("/:id", protectAdmin, ctrl.updateCoupon);
router.delete("/:id", protectAdmin, ctrl.deleteCoupon);

export default router;
