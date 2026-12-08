import LocationPreference from './LocationPreference.js';
import { validCoordinates } from './locationService.js';
export async function getPreferences(req, res) {
  const preferences = await LocationPreference.findOne({ user: req.user._id }).lean();
  res.json({ preferences });
}
export async function savePreferences(req, res) {
  const { latitude, longitude, radiusKm = 5, notificationsEnabled } = req.body || {};
  if (!validCoordinates(latitude, longitude) || ![2,5,10].includes(radiusKm)) {
    return res.status(400).json({ error: 'Invalid coordinates or radius.' });
  }
  if (req.user.role === 'customer' && typeof notificationsEnabled !== 'boolean') {
    return res.status(400).json({ error: 'Choose whether to receive email alerts.' });
  }
  const preferences = await LocationPreference.findOneAndUpdate(
    { user: req.user._id },
    { $set: { latitude, longitude, radiusKm, notificationsEnabled: req.user.role === 'customer' && notificationsEnabled === true } },
    { upsert: true, new: true, runValidators: true }
  );
  res.json({ preferences });
}
export async function removePreferences(req, res) {
  await LocationPreference.deleteOne({ user: req.user._id });
  res.json({ message: 'Saved location removed.' });
}
