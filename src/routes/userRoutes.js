import express from "express";
import * as ctrl from "../controllers/userController.js";
import { protectAdmin, restrictTo } from "../middleware/auth.js";

const router = express.Router();
router.use(protectAdmin, restrictTo("super_admin"));

router.get("/", ctrl.getAdminUsers);
router.post("/", ctrl.createAdminUser);
router.put("/:id", ctrl.updateAdminUser);
router.delete("/:id", ctrl.deleteAdminUser);

export default router;
