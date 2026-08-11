const express = require('express');
const router = express.Router();
const db = require('../db');

// POST /api/wearable/sync - Synchronize wearable data from Android app
router.post('/sync', async (req, res) => {
  try {
    const { userId, deviceId, timestamp, heartRate, spo2, bloodPressure, steps, calories, battery } = req.body;

    if (!userId || !deviceId) {
      return res.status(400).json({ error: "Missing required parameters: userId and deviceId are mandatory." });
    }

    const logEntry = {
      id: `wlog-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId,
      deviceId,
      timestamp: timestamp || new Date().toISOString(),
      heartRate: heartRate || null,
      spo2: spo2 || null,
      bloodPressure: bloodPressure || null,
      steps: steps || 0,
      calories: calories || 0,
      battery: battery || null,
      syncedAt: new Date().toISOString()
    };

    // Store log in db (lowdb / pg helper)
    const logs = (await db.get('wearable_logs')) || [];
    logs.push(logEntry);
    await db.set('wearable_logs', logs);

    console.log(`[Wearable API] Synced data for user ${userId} from device ${deviceId}`);
    return res.status(200).json({ success: true, message: "Smartwatch data synchronized successfully.", logId: logEntry.id });
  } catch (error) {
    console.error('[Wearable API] Error syncing data:', error);
    return res.status(500).json({ error: "Internal server error during data synchronization." });
  }
});

module.exports = router;
