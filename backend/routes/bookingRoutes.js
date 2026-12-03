import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { createBooking, getMyBookings } from "../controllers/bookingController.js";

const router = Router();

// Use case 4: book a slot
router.post("/", protect, createBooking);

// The logged-in customer's bookings
router.get("/mine", protect, getMyBookings);

export default router;