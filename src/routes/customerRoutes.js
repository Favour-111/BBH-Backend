import express from "express";
import * as ctrl from "../controllers/customerController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();
router.use(protectAdmin);

router.get("/", ctrl.getCustomers);
router.get("/:id", ctrl.getCustomer);
router.put("/:id/status", ctrl.updateCustomerStatus);

export default router;
