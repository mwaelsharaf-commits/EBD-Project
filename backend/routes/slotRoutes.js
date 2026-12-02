import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { createSlot } from "../controllers/slotController.js";

const router = Router();

// Use case 2: publish a slot.
// protect runs first (are you logged in?), then createSlot.
router.post("/", protect, createSlot);

export default router;