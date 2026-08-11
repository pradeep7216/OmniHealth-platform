const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const METADATA_PATH = path.join(__dirname, '../data/advance_metadata.json');
const INFERENCE_SCRIPT = path.join(__dirname, '../scripts/predict_inference.py');
const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

let cachedMetadata = null;

function loadMetadata() {
  try {
    if (fs.existsSync(METADATA_PATH)) {
      const raw = fs.readFileSync(METADATA_PATH, 'utf-8');
      cachedMetadata = JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error loading Advance ML metadata:', err);
  }
  return cachedMetadata;
}

// Initial load
loadMetadata();

/**
 * Get symptom categories and symptom checklist metadata
 */
function getMetadata() {
  if (!cachedMetadata) {
    loadMetadata();
  }
  return cachedMetadata;
}

/**
 * Predict diseases based on selected symptoms via FastAPI ML microservice (with local fallback)
 * @param {Array<string>} symptoms 
 * @returns {Promise<Object>}
 */
async function predict(symptoms = []) {
  // 1. Try FastAPI ML Microservice
  try {
    const res = await fetch(`${ML_SERVICE_URL}/predict/symptoms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symptoms })
    });
    if (res.ok) {
      const data = await res.json();
      return data;
    }
  } catch (apiErr) {
    console.log(`[Advance ML Service] FastAPI ML microservice unreachable at ${ML_SERVICE_URL}. Falling back to Python process...`);
  }

  // 2. Fallback to child_process execFile if FastAPI is offline
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(symptoms);
    
    execFile('python', [INFERENCE_SCRIPT, payload], (error, stdout, stderr) => {
      if (error) {
        console.error('Advance ML inference execution error:', error, stderr);
        return reject(new Error('Failed to run ML disease classification inference: ' + (stderr || error.message)));
      }

      try {
        const result = JSON.parse(stdout.trim());
        if (result.error) {
          return reject(new Error(result.error));
        }
        resolve(result);
      } catch (parseErr) {
        console.error('Failed to parse ML inference output:', stdout);
        reject(new Error('Invalid response format from ML inference service'));
      }
    });
  });
}

/**
 * Predict physiological risk score via FastAPI ML microservice
 */
async function predictPhysiological(payload) {
  try {
    const res = await fetch(`${ML_SERVICE_URL}/predict/physiological`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.error('[Advance ML Service] Error calling FastAPI physiological prediction:', err.message);
  }
  return null;
}

module.exports = {
  getMetadata,
  predict,
  predictPhysiological
};
