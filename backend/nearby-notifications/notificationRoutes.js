import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { getPreferences, savePreferences, removePreferences } from './notificationController.js';
import { getNearbyDeals } from './nearbyDealsController.js';
const router = Router();
router.use(protect);
router.use((req, res, next) => {
  if (!['customer','business'].includes(req.user.role)) return res.status(403).json({ error: 'Unsupported account role.' });
  next();
});
router.get('/preferences', getPreferences);
router.get('/deals', getNearbyDeals);
router.put('/preferences', savePreferences);
router.delete('/preferences', removePreferences);
export default router;
