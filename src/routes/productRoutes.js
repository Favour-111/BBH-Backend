import express from "express";
import * as ctrl from "../controllers/productController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.get("/", ctrl.getProducts);
router.get("/stats", protectAdmin, ctrl.getProductStats);
router.get("/id/:id", ctrl.getProductById);
router.get("/:slug", ctrl.getProductBySlug);

router.post("/", protectAdmin, ctrl.createProduct);
router.post("/:id/duplicate", protectAdmin, ctrl.duplicateProduct);
router.put("/:id", protectAdmin, ctrl.updateProduct);
router.delete("/:id", protectAdmin, ctrl.deleteProduct);

export default router;
