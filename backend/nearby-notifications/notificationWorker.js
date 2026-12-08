import { connectDB } from '../db.js';
import Slot from '../models/Slot.js';
import LocationPreference from './LocationPreference.js';
import { notifyNearbyCustomers } from './notificationService.js';

const interval = Number(process.env.NOTIFICATION_POLL_MS || 5000);
const lookbackHours = Number(process.env.NOTIFICATION_LOOKBACK_HOURS || 24);
if (!Number.isFinite(interval) || interval < 1000) throw new Error('Invalid polling interval');
if (!Number.isFinite(lookbackHours) || lookbackHours <= 0 || lookbackHours > 168) throw new Error('Invalid lookback (1–168 hours recommended)');
if (!['preview', 'emailjs'].includes(process.env.EMAIL_MODE)) throw new Error('Set EMAIL_MODE=preview or emailjs');
// For real-email development, use a separate database. Never default to the shared team database.
const dbName = (process.env.MONGODB_DB_NAME || 'forsa').trim();
if (process.env.EMAIL_MODE === 'emailjs' && (!dbName || dbName === 'forsa')) {
  throw new Error('Set MONGODB_DB_NAME to an approved isolated demo database before sending real emails.');
}
await connectDB();
await LocationPreference.init();
let running = false;

async function checkAvailableDeals() {
  if (running) return;
  running = true;
  try {
    const now = new Date();
    // Revisit recent, available slots so late subscribers can receive alerts too.
    const slots = Slot.find({
      createdAt: { $gte: new Date(now.getTime() - lookbackHours * 3600000) },
      startTime: { $gt: now },
      spotsLeft: { $gt: 0 }
    }).sort({ createdAt: 1, _id: 1 }).lean().cursor({ batchSize: 100 });
    for await (const slot of slots) {
      const stats = await notifyNearbyCustomers(slot);
      if (stats.accepted || stats.previewed || stats.failed) {
        console.log(`Notification results for ${slot.serviceName}:`, stats);
      }
    }
  } catch (err) {
    console.error('Notification worker error:', err.message);
  } finally {
    running = false;
  }
}
console.log(`Nearby worker ready. Mode: ${process.env.EMAIL_MODE}; poll interval: ${interval} ms; lookback: ${lookbackHours}h`);
await checkAvailableDeals();
setInterval(checkAvailableDeals, interval);
