import mongoose from "mongoose";
import Slot from "../models/Slot.js";
import Booking from "../models/Booking.js";

// =====================================
// GET ALL DEALS
// GET /api/deals
// =====================================

export async function getDeals(req, res) {
  // Only deals that have not started yet and still have spots
  const deals = await Slot.find({
    startTime: { $gt: new Date() },
    spotsLeft: { $gt: 0 },
  }).sort({ startTime: 1 }); // soonest first

  res.json(deals);
}

// =====================================
// GET ONE DEAL
// GET /api/deals/:id
// =====================================

export async function getDeal(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "Invalid deal ID." });
  }

  const deal = await Slot.findById(id);
  if (!deal) {
    return res.status(404).json({ error: "Deal not found." });
  }

  res.json(deal);
}

// =====================================
// USE CASE 4: A CUSTOMER BOOKS A SLOT
// POST /api/bookings
// =====================================

export async function createBooking(req, res) {
  // 1. Only customer accounts can book
  //    (req.user was set by the protect middleware, from the token)
  if (req.user.role !== "customer") {
    return res.status(403).json({ error: "Only customer accounts can book slots." });
  }

  // 2. Take the form data out of the request body
  const { slotId, spots } = req.body;
  const numberOfSpots = Number(spots);

  // 3. Check the slot ID and the number of spots
  if (!mongoose.isValidObjectId(slotId)) {
    return res.status(400).json({ error: "Invalid deal ID." });
  }
  if (!Number.isInteger(numberOfSpots) || numberOfSpots < 1) {
    return res.status(400).json({ error: "Please choose at least 1 spot." });
  }

  // 4. Find the slot in MongoDB
  const slot = await Slot.findById(slotId);
  if (!slot) {
    return res.status(404).json({ error: "Deal not found." });
  }

  // 5. There must be enough spots left
  if (slot.spotsLeft < numberOfSpots) {
    return res.status(400).json({ error: `Only ${slot.spotsLeft} spots left.` });
  }

  // 6. Take the spots from the slot and save it
  slot.spotsLeft = slot.spotsLeft - numberOfSpots;
  await slot.save();

  // 7. Save the booking. Total price = spots × deal price
  const booking = await Booking.create({
    customer: req.user._id,
    slot: slot._id,
    spots: numberOfSpots,
    totalPrice: numberOfSpots * slot.dealPrice,
  });

  // 8. 201 = created. Send the saved booking back
  res.status(201).json(booking);
}

// =====================================
// MY BOOKINGS
// GET /api/bookings/mine
// =====================================

export async function getMyBookings(req, res) {
  // All bookings of the logged-in customer.
  // populate("slot") replaces the slot ID with the full slot,
  // so the page can show the service name and date.
  const bookings = await Booking.find({ customer: req.user._id }).populate("slot");

  res.json(bookings);
}