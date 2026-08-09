import express from "express";
import * as ctrl from "../controllers/socialController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", ctrl.getSocialAccounts);
router.post("/", protectAdmin, ctrl.createSocialAccount);
router.put("/:id", protectAdmin, ctrl.updateSocialAccount);
router.delete("/:id", protectAdmin, ctrl.deleteSocialAccount);

export default router;
