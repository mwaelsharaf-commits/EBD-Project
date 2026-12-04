import { Router } from "express";
import { protect } from "../middleware/auth.js";
import {
  createBooking,
  getMyBookings,
  updateBooking,
  cancelBooking
} from "../controllers/bookingController.js";
const router = Router();

// Use case 4: book a slot
router.post("/", protect, createBooking);

// The logged-in customer's bookings
router.get("/mine", protect, getMyBookings);
router.put("/:id", protect, updateBooking);
router.delete("/:id", protect, cancelBooking);
export default router;
