import express from "express";
import * as ctrl from "../controllers/collaborationController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", ctrl.createCollaboration);
router.get("/", protectAdmin, ctrl.getCollaborations);
router.put("/:id", protectAdmin, ctrl.updateCollaboration);
router.delete("/:id", protectAdmin, ctrl.deleteCollaboration);

export default router;
