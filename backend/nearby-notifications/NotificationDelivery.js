import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  _id: String,
  slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'previewed', 'failed'], default: 'pending' },
}, { timestamps: true });
export default mongoose.model('NotificationDelivery', schema);
