import LocationPreference from './LocationPreference.js';
import NotificationDelivery from './NotificationDelivery.js';
import User from '../models/User.js';
import Slot from '../models/Slot.js';
import { calculateDistance, isWithinRadius } from './locationService.js';
import { sendDealEmail } from './emailService.js';
export async function notifyNearbyCustomers(slot) {
  const stats = { checked: 0, matched: 0, accepted: 0, previewed: 0, failed: 0, duplicates: 0 };
  const businessLocation = await LocationPreference.findOne({ user: slot.business }).lean();
  const business = await User.findById(slot.business).select('name businessName role').lean();
  if (!businessLocation || business?.role !== 'business') {
    console.log('Skipped slot: business location missing.');
    return stats;
  }
  const subscriptions = await LocationPreference.find({ notificationsEnabled: true }).populate({ path: 'user', select: 'name email role' }).lean();
  for (const subscription of subscriptions) {
    const customer = subscription.user;
    if (customer?.role !== 'customer' || !customer.email) continue;
    stats.checked++;
    // Re-read subscription to respect recent opt-out or location changes.
    const pref = await LocationPreference.findOne({ user: customer._id, notificationsEnabled: true }).lean();
    if (!pref) continue;
    const distance = calculateDistance(businessLocation.latitude, businessLocation.longitude, pref.latitude, pref.longitude);
    if (!isWithinRadius(distance, pref.radiusKm)) continue;
    stats.matched++;
    const id = `${slot._id}:${customer._id}`;
    if (await NotificationDelivery.exists({ _id: id })) { stats.duplicates++; continue; }
    // Check that the slot is still available before attempting to send.
    const current = await Slot.findOne({ _id: slot._id, spotsLeft: { $gt: 0 }, startTime: { $gt: new Date() } }).lean();
    if (!current) break;
    try {
      await NotificationDelivery.create({ _id: id, slot: slot._id, customer: customer._id, status: 'pending' });
    } catch (err) {
      if (err.code === 11000) { stats.duplicates++; continue; }
      throw err;
    }
    let status;
    try {
      status = await sendDealEmail({ customer, business, slot: current, distance });
    } catch (err) {
      status = 'failed';
      console.error('Email attempt failed:', err.message);
    }
    await NotificationDelivery.updateOne({ _id: id }, { $set: { status } });
    stats[status]++;
    console.log(`Matched customer: ${distance.toFixed(3)} km / ${pref.radiusKm} km; ${status}`);
  }
  return stats;
}
