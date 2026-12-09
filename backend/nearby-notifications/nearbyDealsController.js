import Slot from '../models/Slot.js';
import LocationPreference from './LocationPreference.js';
import { validCoordinates, calculateDistance, isWithinRadius } from './locationService.js';

// Read-only discovery: use the authenticated customer's SAVED location and radius.
export async function getNearbyDeals(req, res) {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ error: 'Only customers can discover nearby deals.' });
  }
  const pref = await LocationPreference.findOne({ user: req.user._id }).lean();
  if (!pref || !validCoordinates(pref.latitude, pref.longitude)) {
    return res.json({ deals: [], hasLocation: false });
  }
  const slots = await Slot.find({ startTime: { $gt: new Date() }, spotsLeft: { $gt: 0 } })
    .select('business serviceName category startTime originalPrice dealPrice spotsLeft')
    .populate({ path: 'business', select: 'name businessName role' }).lean();
  const businessIds = [...new Set(slots.filter(s => s.business?.role === 'business').map(s => String(s.business._id)))];
  const locations = await LocationPreference.find({ user: { $in: businessIds } })
    .select('user latitude longitude').lean();
  const byBusiness = new Map(locations.map(location => [String(location.user), location]));
  const deals = [];
  for (const slot of slots) {
    if (slot.business?.role !== 'business') continue;
    const location = byBusiness.get(String(slot.business._id));
    if (!location || !validCoordinates(location.latitude, location.longitude)) continue;
    const distanceKm = calculateDistance(pref.latitude, pref.longitude, location.latitude, location.longitude);
    if (!isWithinRadius(distanceKm, pref.radiusKm)) continue;
    // Return display data only, never precise coordinates or other users' emails.
    deals.push({ _id: String(slot._id), serviceName: slot.serviceName, category: slot.category,
      businessName: slot.business.businessName || slot.business.name, startTime: slot.startTime,
      originalPrice: slot.originalPrice, dealPrice: slot.dealPrice, spotsLeft: slot.spotsLeft, distanceKm });
  }
  deals.sort((a, b) => a.distanceKm - b.distanceKm || new Date(a.startTime) - new Date(b.startTime) || a._id.localeCompare(b._id));
  res.json({ deals, hasLocation: true, radiusKm: pref.radiusKm });
}
