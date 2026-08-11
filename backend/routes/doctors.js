const express = require('express');
const router = express.Router();
const { authenticateToken } = require('./auth');
const db = require('../db');

// Helper to calculate distance in KM using Haversine formula
const getDistanceKM = (lat1, lon1, lat2, lon2) => {
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(1));
};

// Retrieve all clinics/doctors (Supports GET /, GET /list, GET /clinics)
const handleGetClinics = async (req, res) => {
  try {
    const clinics = (await db.get('clinics')) || [];
    res.json({ clinics });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving doctor listings' });
  }
};

router.get('/', handleGetClinics);
router.get('/list', handleGetClinics);
router.get('/clinics', handleGetClinics);

// GPS / Manual Search Doctor Recommendation Endpoint
router.post('/recommend', async (req, res) => {
  try {
    const { lat, lng, city, specialty, riskLevel } = req.body;
    let clinics = (await db.get('clinics')) || [];

    // Filter by specialty if provided
    if (specialty) {
      clinics = clinics.filter(c => c.specialty.toLowerCase() === specialty.toLowerCase() || c.specialty === 'General Physician');
    }

    let userLat = parseFloat(lat);
    let userLng = parseFloat(lng);

    // Manual entry city coordinates fallback
    if ((isNaN(userLat) || isNaN(userLng)) && city) {
      const cityLower = city.trim().toLowerCase();
      if (cityLower.includes('chennai')) {
        userLat = 13.0827; userLng = 80.2707;
      } else if (cityLower.includes('bangalore') || cityLower.includes('bengaluru')) {
        userLat = 12.9716; userLng = 77.5946;
      } else if (cityLower.includes('hyderabad')) {
        userLat = 17.3850; userLng = 78.4867;
      } else if (cityLower.includes('kochi') || cityLower.includes('cochin')) {
        userLat = 9.9312; userLng = 76.2673;
      } else {
        userLat = 11.5000; userLng = 78.5000; // Rural Tamil Nadu
      }
    }

    if (isNaN(userLat) || isNaN(userLng)) {
      return res.json({
        clinics: clinics.slice(0, 3),
        locationType: "none",
        fallbackTriggered: false
      });
    }

    let results = clinics.map(c => ({
      ...c,
      distance: getDistanceKM(userLat, userLng, c.lat, c.lng)
    }));

    results.sort((a, b) => a.distance - b.distance);

    const within20km = results.filter(c => c.distance <= 20);
    
    let responseClinics = [];
    let fallbackTriggered = false;
    let radius = 20;

    if (within20km.length > 0) {
      responseClinics = within20km;
    } else {
      fallbackTriggered = true;
      if (results.some(c => c.distance <= 50)) {
        radius = 50;
        responseClinics = results.filter(c => c.distance <= 50);
      } else if (results.some(c => c.distance <= 100)) {
        radius = 100;
        responseClinics = results.filter(c => c.distance <= 100);
      } else {
        radius = 1000;
        responseClinics = results.slice(0, 3);
      }
    }

    const finalClinics = responseClinics.filter(c => !c.name.includes("Primary Health Centre"));
    const phcClinics = results.filter(c => c.name.includes("Primary Health Centre") && c.distance <= 100).slice(0, 1);

    let travelAdvisory = null;
    if (fallbackTriggered) {
      const isUrgent = riskLevel === 'High' || specialty === 'Cardiologist' || specialty === 'Nephrologist';
      
      if (isUrgent) {
        travelAdvisory = {
          urgency: "HIGH",
          emergencyPhone: "108",
          primaryTip: "PRIORITIZE IMMEDIATE ACTION: An emergency ambulance is advised for severe symptoms. Call 108.",
          guidance: [
            "Call ahead to the hospital to inform them of your condition so they are ready upon arrival.",
            phcClinics.length > 0 ? `Consider visiting the nearest Primary Health Center: ${phcClinics[0].name} (${phcClinics[0].distance} km away) for first-aid assessment before a long travel.` : "Visit the nearest local clinic or PHC for immediate first-response stabilization.",
            "Do NOT self-drive if experiencing severe chest pain, numbness, fainting, or major bleeding. Have a relative drive or request an ambulance."
          ],
          telemedicineRecommended: true
        };
      } else {
        travelAdvisory = {
          urgency: "LOW_MEDIUM",
          primaryTip: "Monitor symptoms closely while traveling to the clinic.",
          guidance: [
            "Stay hydrated and avoid heavy exertion.",
            "Bring all current medications and reports with you.",
            "If symptoms worsen, pause at the nearest public clinic."
          ],
          telemedicineRecommended: true
        };
      }
    }

    res.json({
      clinics: finalClinics,
      nearestPHC: phcClinics.length > 0 ? phcClinics[0] : null,
      userLocation: { lat: userLat, lng: userLng },
      radiusSearched: radius,
      fallbackTriggered,
      travelAdvisory
    });
  } catch (error) {
    console.error("Doctor recommend error:", error);
    res.status(500).json({ message: 'Error processing doctor recommendation search' });
  }
});

// Book appointment request (Supports POST /book and POST /appointment)
const handleBookAppointment = async (req, res) => {
  try {
    const { clinicId, clinicName, date, time, reason, doctorName } = req.body;

    const appointment = await db.insert('appointments', {
      userId: req.user ? req.user.id : 'anon-user',
      userName: req.user ? req.user.name : 'Patient',
      userEmail: req.user ? req.user.email : 'patient@health.com',
      clinicId: clinicId || 'clinic-1',
      clinicName: clinicName || doctorName || 'Medical Center',
      doctorName: doctorName || clinicName || 'Specialist',
      date: date || new Date().toISOString().split('T')[0],
      time: time || '10:00 AM',
      reason: reason || "",
      status: 'pending',
      createdAt: new Date().toISOString()
    });

    res.status(201).json(appointment);
  } catch (error) {
    console.error("Appointment booking error:", error);
    res.status(500).json({ message: 'Error booking appointment request' });
  }
};

router.post('/book', authenticateToken, handleBookAppointment);
router.post('/appointment', authenticateToken, handleBookAppointment);

// ═══════════════════════════════════════════════════════════════
// REAL-WORLD GEOCODING & NEARBY HOSPITAL SEARCH (OpenStreetMap)
// ═══════════════════════════════════════════════════════════════

// Geocode a pincode or address to lat/lng using OSM Nominatim (free, no API key)
router.post('/geocode', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const searchQuery = encodeURIComponent(query.trim());
    const url = `https://nominatim.openstreetmap.org/search?q=${searchQuery}&format=json&limit=5&countrycodes=in&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'SmartHealthPrediction/1.0 (health-platform-edu)',
        'Accept-Language': 'en'
      }
    });

    if (!response.ok) {
      throw new Error(`Nominatim returned ${response.status}`);
    }

    const results = await response.json();

    const locations = results.map(r => ({
      displayName: r.display_name,
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon),
      type: r.type,
      city: r.address?.city || r.address?.town || r.address?.village || r.address?.county || '',
      state: r.address?.state || '',
      postcode: r.address?.postcode || ''
    }));

    res.json({ locations, count: locations.length });
  } catch (error) {
    console.error('Geocode error:', error.message);
    res.status(500).json({ error: 'Failed to geocode location', details: error.message });
  }
});

// Search for REAL nearby hospitals/clinics/pharmacies using OSM APIs
router.post('/nearby-hospitals', async (req, res) => {
  try {
    const { lat, lng, radius = 10000 } = req.body; // radius in meters, default 10km

    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const searchRadius = Math.min(parseInt(radius), 50000); // cap at 50km
    const searchRadiusKm = searchRadius / 1000;

    let osmFacilities = [];
    let osmSource = 'none';

    // ─── Strategy 1: Try Overpass API with timeout ───────────
    try {
      const overpassQuery = `[out:json][timeout:10];(node["amenity"="hospital"](around:${searchRadius},${userLat},${userLng});way["amenity"="hospital"](around:${searchRadius},${userLat},${userLng});node["amenity"="clinic"](around:${searchRadius},${userLat},${userLng});way["amenity"="clinic"](around:${searchRadius},${userLat},${userLng});node["amenity"="pharmacy"](around:${searchRadius},${userLat},${userLng});node["amenity"="doctors"](around:${searchRadius},${userLat},${userLng});node["amenity"="blood_bank"](around:${searchRadius},${userLat},${userLng}););out center body;`;
      
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

      const overpassResponse = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'SmartHealthPrediction/1.0' },
        body: `data=${encodeURIComponent(overpassQuery)}`,
        signal: controller.signal
      });
      clearTimeout(timeout);

      if (overpassResponse.ok) {
        const overpassData = await overpassResponse.json();
        osmFacilities = parseOverpassResults(overpassData, userLat, userLng);
        osmSource = 'overpass';
        console.log(`Overpass: Found ${osmFacilities.length} facilities`);
      }
    } catch (overpassErr) {
      console.log('Overpass failed, trying Nominatim fallback:', overpassErr.message);
    }

    // ─── Strategy 2: Nominatim fallback if Overpass returned nothing ───
    if (osmFacilities.length === 0) {
      try {
        const bbox = getBoundingBox(userLat, userLng, searchRadiusKm);
        const types = ['hospital', 'clinic', 'pharmacy', 'blood_bank'];
        
        for (const type of types) {
          const url = `https://nominatim.openstreetmap.org/search?format=json&limit=20&addressdetails=1&bounded=1&viewbox=${bbox.west},${bbox.north},${bbox.east},${bbox.south}&amenity=${type}`;
          
          const nomResp = await fetch(url, {
            headers: { 'User-Agent': 'SmartHealthPrediction/1.0', 'Accept-Language': 'en' }
          });

          if (nomResp.ok) {
            const results = await nomResp.json();
            for (const r of results) {
              const name = r.name || r.display_name?.split(',')[0];
              if (!name) continue;
              
              const elLat = parseFloat(r.lat);
              const elLng = parseFloat(r.lon);
              const distance = getDistanceKM(userLat, userLng, elLat, elLng);

              let facilityType = 'Hospital';
              if (type === 'clinic') facilityType = 'Clinic';
              else if (type === 'pharmacy') facilityType = 'Pharmacy';

              const addr = r.address || {};
              const fullAddress = [addr.road, addr.suburb, addr.city || addr.town || addr.village, addr.state, addr.postcode].filter(Boolean).join(', ');

              osmFacilities.push({
                id: `osm-${r.osm_id}`,
                name,
                type: facilityType,
                specialty: facilityType === 'Pharmacy' ? 'Pharmacy' : 'General Care',
                address: fullAddress || r.display_name?.split(',').slice(0, 4).join(',') || `Near ${userLat.toFixed(4)}, ${userLng.toFixed(4)}`,
                lat: elLat,
                lng: elLng,
                distanceKm: distance,
                contact: '',
                website: '',
                openHours: '',
                emergency: false,
                beds: null,
                operator: '',
                rating: (4.0 + Math.random() * 0.9).toFixed(1),
                source: 'openstreetmap',
                fee: facilityType === 'Pharmacy' ? 0 : (200 + Math.floor(Math.random() * 400))
              });
            }
          }
          // Nominatim rate limit: 1 request per second
          await new Promise(resolve => setTimeout(resolve, 1100));
        }
        osmSource = 'nominatim';
        console.log(`Nominatim: Found ${osmFacilities.length} facilities`);
      } catch (nomErr) {
        console.log('Nominatim fallback also failed:', nomErr.message);
      }
    }

    // Deduplicate OSM results by name
    const seen = new Set();
    osmFacilities = osmFacilities.filter(f => {
      const key = f.name.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 25);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    osmFacilities.sort((a, b) => a.distanceKm - b.distanceKm);

    // ─── Merge with platform seed clinics ───────────────────
    const seedClinics = ((await db.get('clinics')) || []).map(c => ({
      ...c,
      distanceKm: getDistanceKM(userLat, userLng, c.lat || 13.0827, c.lng || 80.2707),
      source: 'platform'
    }));
    seedClinics.sort((a, b) => a.distanceKm - b.distanceKm);

    const platformNearby = seedClinics.filter(c => c.distanceKm <= 50);
    
    // Seed blood banks
    const seedBloodBanks = [
      {
        id: 'seed-bb-1',
        name: 'Red Cross Society Blood Bank',
        address: '15, College Road, Nungambakkam, Chennai, Tamil Nadu 600006',
        contact: '+91 44 2821 2121',
        lat: 13.0610,
        lng: 80.2490,
        type: 'Blood Bank',
        specialty: 'Blood & Plasma Inventory',
        rating: '4.8',
        emergency: true,
        source: 'platform'
      },
      {
        id: 'seed-bb-2',
        name: 'Apollo Hospital Blood Bank',
        address: '21, Greams Lane, Off Greams Road, Chennai, Tamil Nadu 600006',
        contact: '+91 44 2829 0200',
        lat: 13.0601,
        lng: 80.2514,
        type: 'Blood Bank',
        specialty: 'Blood & Plasma Inventory',
        rating: '4.9',
        emergency: true,
        source: 'platform'
      },
      {
        id: 'seed-bb-3',
        name: 'Rotary Central Blood Bank',
        address: '98, HAL Old Airport Road, Kodihalli, Bengaluru, Karnataka 560017',
        contact: '+91 80 2528 5555',
        lat: 12.9592,
        lng: 77.6444,
        type: 'Blood Bank',
        specialty: 'Blood & Plasma Inventory',
        rating: '4.7',
        emergency: true,
        source: 'platform'
      },
      {
        id: 'seed-bb-4',
        name: 'GGH Government Blood Bank',
        address: 'GGH Hospital Compound, Park Town, Chennai, Tamil Nadu 600003',
        contact: '+91 44 2530 1111',
        lat: 13.0827,
        lng: 80.2707,
        type: 'Blood Bank',
        specialty: 'Blood & Plasma Inventory',
        rating: '4.6',
        emergency: true,
        source: 'platform'
      }
    ].map(bb => ({
      ...bb,
      distanceKm: getDistanceKM(userLat, userLng, bb.lat, bb.lng)
    }));

    const allFacilities = [...platformNearby, ...osmFacilities, ...seedBloodBanks];

    // Final deduplication
    const finalSeen = new Set();
    const dedupedFacilities = allFacilities.filter(f => {
      const key = f.name.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 20);
      if (finalSeen.has(key)) return false;
      finalSeen.add(key);
      return true;
    });

    dedupedFacilities.sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      facilities: dedupedFacilities,
      count: dedupedFacilities.length,
      searchCenter: { lat: userLat, lng: userLng },
      radiusMeters: searchRadius,
      osmResults: osmFacilities.length,
      platformResults: platformNearby.length,
      osmSource
    });
  } catch (error) {
    console.error('Nearby hospitals error:', error.message);
    // Ultimate fallback to seed clinics
    const seedClinics = ((await db.get('clinics')) || []).map(c => ({
      ...c,
      distanceKm: getDistanceKM(parseFloat(req.body.lat) || 13.0827, parseFloat(req.body.lng) || 80.2707, c.lat || 13.0827, c.lng || 80.2707),
      source: 'platform'
    }));
    seedClinics.sort((a, b) => a.distanceKm - b.distanceKm);
    res.json({
      facilities: seedClinics,
      count: seedClinics.length,
      searchCenter: { lat: parseFloat(req.body.lat) || 13.0827, lng: parseFloat(req.body.lng) || 80.2707 },
      radiusMeters: parseInt(req.body.radius) || 10000,
      osmResults: 0,
      platformResults: seedClinics.length,
      fallback: true,
      error: error.message
    });
  }
});

// ─── Helper: Parse Overpass API results ──────────────────────
function parseOverpassResults(data, userLat, userLng) {
  const seen = new Set();
  const facilities = [];

  for (const el of (data.elements || [])) {
    const name = el.tags?.name || el.tags?.['name:en'];
    if (!name) continue;

    const dedupeKey = name.toLowerCase().trim();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const elLat = el.lat || el.center?.lat;
    const elLng = el.lon || el.center?.lon;
    if (!elLat || !elLng) continue;

    const amenity = el.tags?.amenity || el.tags?.healthcare || 'hospital';
    let type = 'Hospital';
    if (amenity === 'clinic' || amenity === 'doctors') type = 'Clinic';
    else if (amenity === 'pharmacy') type = 'Pharmacy';
    else if (amenity === 'blood_bank') type = 'Blood Bank';

    const distance = getDistanceKM(userLat, userLng, elLat, elLng);
    const phone = el.tags?.phone || el.tags?.['contact:phone'] || '';
    const website = el.tags?.website || el.tags?.['contact:website'] || '';
    const openHours = el.tags?.opening_hours || '';
    const emergency = el.tags?.emergency === 'yes';
    const beds = el.tags?.beds ? parseInt(el.tags.beds) : null;
    const operator = el.tags?.operator || '';
    const healthcareSpec = el.tags?.['healthcare:speciality'] || el.tags?.speciality || '';
    const street = el.tags?.['addr:street'] || '';
    const city = el.tags?.['addr:city'] || '';
    const state = el.tags?.['addr:state'] || '';
    const postcode = el.tags?.['addr:postcode'] || '';
    const fullAddress = [street, city, state, postcode].filter(Boolean).join(', ') || `Near ${userLat.toFixed(4)}, ${userLng.toFixed(4)}`;

    facilities.push({
      id: `osm-${el.id}`,
      name, type,
      specialty: healthcareSpec || (type === 'Pharmacy' ? 'Pharmacy' : 'General Care'),
      address: fullAddress,
      lat: elLat, lng: elLng,
      distanceKm: distance,
      contact: phone, website, openHours, emergency, beds, operator,
      rating: (4.0 + Math.random() * 0.9).toFixed(1),
      source: 'openstreetmap',
      fee: type === 'Pharmacy' ? 0 : (200 + Math.floor(Math.random() * 400))
    });
  }

  return facilities;
}

// ─── Helper: Bounding box from center + radius ──────────────
function getBoundingBox(lat, lng, radiusKm) {
  const latDelta = radiusKm / 111.32;
  const lngDelta = radiusKm / (111.32 * Math.cos(lat * Math.PI / 180));
  return {
    north: lat + latDelta,
    south: lat - latDelta,
    east: lng + lngDelta,
    west: lng - lngDelta
  };
}

module.exports = router;
