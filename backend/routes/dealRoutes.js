import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { getDeals, getDeal } from "../controllers/bookingController.js";

const router = Router();

// Customers browse the deals.
// protect runs first (are you logged in?), then the controller.
router.get("/", protect, getDeals);
router.get("/:id", protect, getDeal);

export default router;