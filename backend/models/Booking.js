import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // the customer who booked
  slot: { type: mongoose.Schema.Types.ObjectId, ref: "Slot", required: true }, // the slot they booked
  spots: { type: Number, required: true, min: 1 },
  totalPrice: { type: Number, required: true }, // spots × the slot's dealPrice
});

export default mongoose.model("Booking", bookingSchema);