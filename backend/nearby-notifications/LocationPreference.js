import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  notificationsEnabled: { type: Boolean, default: false },
  radiusKm: { type: Number, enum: [2, 5, 10], default: 5 },
}, { timestamps: true });
export default mongoose.model('LocationPreference', schema);
