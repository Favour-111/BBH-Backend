import express from "express";
import * as ctrl from "../controllers/wishlistController.js";
import { protectCustomer } from "../middleware/auth.js";

const router = express.Router();
router.use(protectCustomer);

router.get("/", ctrl.getWishlist);
router.post("/toggle", ctrl.toggleWishlistItem);
router.delete("/", ctrl.clearWishlist);

export default router;
