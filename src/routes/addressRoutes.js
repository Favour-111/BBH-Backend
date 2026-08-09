import express from "express";
import * as ctrl from "../controllers/addressController.js";
import { protectCustomer } from "../middleware/auth.js";

const router = express.Router();
router.use(protectCustomer);

router.get("/", ctrl.getAddresses);
router.post("/", ctrl.createAddress);
router.put("/:id", ctrl.updateAddress);
router.delete("/:id", ctrl.deleteAddress);
router.put("/:id/default", ctrl.setDefaultAddress);

export default router;
