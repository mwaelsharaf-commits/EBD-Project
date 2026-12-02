import Slot from "../models/Slot.js";

// =====================================
// USE CASE 2: A BUSINESS PUBLISHES AN EMPTY SLOT
// POST /api/slots
// =====================================

export async function createSlot(req, res) {
  // 1. Only business accounts can publish slots
  //    (req.user was set by the protect middleware, from the token)
  if (req.user.role !== "business") {
    return res.status(403).json({ error: "Only business accounts can publish slots." });
  }

  // 2. Take the form data out of the request body
  const {
    serviceName,
    category,
    description,
    startTime,
    durationMinutes,
    originalPrice,
    dealPrice,
    totalSpots,
  } = req.body;

  // 3. Every required field must be filled in
  if (!serviceName || !category || !startTime || !durationMinutes || !originalPrice || !dealPrice || !totalSpots) {
    return res.status(400).json({ error: "Please fill in all the required fields." });
  }

  // 4. Prices and spots must be more than 0
  if (Number(dealPrice) <= 0 || Number(totalSpots) < 1) {
    return res.status(400).json({ error: "Prices and number of spots must be more than 0." });
  }

  // 5. The deal price must be lower than the original price
  if (Number(dealPrice) >= Number(originalPrice)) {
    return res.status(400).json({ error: "Deal price must be lower than the original price." });
  }

  // 6. Save the slot in MongoDB.
  //    spotsLeft starts the same as totalSpots: nobody has booked yet.
  const slot = await Slot.create({
    business: req.user._id,
    serviceName: serviceName,
    category: category,
    description: description,
    startTime: new Date(startTime),
    durationMinutes: Number(durationMinutes),
    originalPrice: Number(originalPrice),
    dealPrice: Number(dealPrice),
    totalSpots: Number(totalSpots),
    spotsLeft: Number(totalSpots),
  });

  // 7. 201 = created. Send the saved slot back (with the _id MongoDB made)
  res.status(201).json(slot);
}