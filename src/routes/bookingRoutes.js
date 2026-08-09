import express from "express";
import * as ctrl from "../controllers/bookingController.js";
import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/", ctrl.createBooking);
router.get("/", protectAdmin, ctrl.getBookings);
router.put("/:id", protectAdmin, ctrl.updateBooking);
router.delete("/:id", protectAdmin, ctrl.deleteBooking);

export default router;
