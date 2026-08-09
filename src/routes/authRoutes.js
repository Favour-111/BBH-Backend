import express from "express";
import * as auth from "../controllers/authController.js";
import { protectCustomer, protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/logout", auth.logout);
router.get("/me", protectCustomer, auth.getMe);
router.put("/me", protectCustomer, auth.updateMe);
router.put("/change-password", protectCustomer, auth.changePassword);
router.post("/forgot-password", auth.forgotPassword);
router.put("/reset-password/:token", auth.resetPassword);

router.post("/admin/login", auth.adminLogin);
router.post("/admin/logout", auth.adminLogout);
router.get("/admin/me", protectAdmin, auth.getAdminMe);

export default router;
