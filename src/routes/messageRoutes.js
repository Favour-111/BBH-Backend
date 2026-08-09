import express from "express";
import * as ctrl from "../controllers/messageController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", ctrl.createMessage);
router.get("/", protectAdmin, ctrl.getMessages);
router.put("/:id", protectAdmin, ctrl.updateMessage);
router.delete("/:id", protectAdmin, ctrl.deleteMessage);

export default router;
