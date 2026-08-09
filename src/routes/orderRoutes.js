import express from "express";
import * as ctrl from "../controllers/orderController.js";
import { protectAdmin, optionalCustomer, protectCustomer } from "../middleware/auth.js";

const router = express.Router();

router.post("/", optionalCustomer, ctrl.createOrder);
router.get("/verify/:reference", ctrl.verifyPayment);
router.get("/track/:orderNumber", ctrl.trackOrder);
router.get("/mine", protectCustomer, ctrl.getMyOrders);

router.get("/admin/all", protectAdmin, ctrl.getAllOrders);
router.put("/:id/status", protectAdmin, ctrl.updateOrderStatus);
router.post("/:id/refund", protectAdmin, ctrl.refundOrder);
router.post("/:id/resend-email", protectAdmin, ctrl.resendOrderEmail);

router.get("/:id", optionalCustomer, ctrl.getOrderById);

export default router;
