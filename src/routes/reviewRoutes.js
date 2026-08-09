import express from "express";
import * as ctrl from "../controllers/reviewController.js";
import { protectCustomer, protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/featured", ctrl.getFeaturedReviews);
router.get("/product/:productId", ctrl.getProductReviews);
router.post("/", protectCustomer, ctrl.createReview);

router.get("/", protectAdmin, ctrl.getAllReviews);
router.put("/:id", protectAdmin, ctrl.updateReviewStatus);
router.delete("/:id", protectAdmin, ctrl.deleteReview);

export default router;
