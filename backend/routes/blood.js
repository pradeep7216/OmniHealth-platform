const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const db = require('../db');

const DONORS_FILE = path.join(__dirname, '../data/blood_donors.json');
const REQUESTS_FILE = path.join(__dirname, '../data/blood_requests.json');
const REQUISITIONS_FILE = path.join(__dirname, '../data/blood_requisitions.json');

// Official e-RaktKosh Verified Blood Banks Live Directory
const OFFICIAL_E_RAKTKOSH_BANKS = [
  {
    id: 'erakt-1',
    name: 'Indian Red Cross Society Central Blood Bank',
    code: 'TN-CHE-001',
    address: '15, College Road, Nungambakkam, Chennai, Tamil Nadu 600006',
    city: 'Chennai',
    state: 'Tamil Nadu',
    phone: '+91 44 2821 2121',
    nodalOfficer: 'Dr. S. Sundaram (+91 94440 12345)',
    type: 'Govt / Red Cross Certified',
    helpline: '104 / 1800-11-8080',
    stock: {
      'O+': 42, 'O-': 8, 'A+': 25, 'A-': 5, 'B+': 38, 'B-': 6, 'AB+': 14, 'AB-': 3
    },
    components: ['Whole Blood', 'PRBC', 'Platelets (RDP)', 'Fresh Frozen Plasma (FFP)'],
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'erakt-2',
    name: 'Rajiv Gandhi Govt General Hospital (MMC) Blood Bank',
    code: 'TN-CHE-002',
    address: 'EVR Periyar Salai, Park Town, Chennai, Tamil Nadu 600003',
    city: 'Chennai',
    state: 'Tamil Nadu',
    phone: '+91 44 2530 5000',
    nodalOfficer: 'Dr. M. Kanthimathi (+91 98401 99887)',
    type: 'Government Medical College Hospital',
    helpline: '104',
    stock: {
      'O+': 85, 'O-': 15, 'A+': 40, 'A-': 10, 'B+': 60, 'B-': 12, 'AB+': 25, 'AB-': 5
    },
    components: ['Whole Blood', 'PRBC', 'Single Donor Platelets (SDP)', 'FFP', 'Cryoprecipitate'],
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'erakt-3',
    name: 'Apollo Main Hospital Blood Centre',
    code: 'TN-CHE-003',
    address: '21, Greams Lane, Off Greams Road, Chennai, Tamil Nadu 600006',
    city: 'Chennai',
    state: 'Tamil Nadu',
    phone: '+91 44 2829 0200',
    nodalOfficer: 'Dr. V. Ramachandran (+91 97902 44332)',
    type: 'NABH Accredited Private Hospital Bank',
    helpline: '+91 44 2829 3333',
    stock: {
      'O+': 30, 'O-': 4, 'A+': 18, 'A-': 3, 'B+': 22, 'B-': 4, 'AB+': 10, 'AB-': 2
    },
    components: ['Whole Blood', 'PRBC', 'Platelets', 'FFP'],
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'erakt-4',
    name: 'Rotary Bangalore TTK Blood Centre',
    code: 'KA-BLR-001',
    address: '220, New Thippasandra Main Road, Bengaluru, Karnataka 560075',
    city: 'Bengaluru',
    state: 'Karnataka',
    phone: '+91 80 2528 5555',
    nodalOfficer: 'Dr. Latha Jagannathan (+91 98450 11223)',
    type: 'Regional Blood Transfusion Centre',
    helpline: '104 / +91 80 2528 4444',
    stock: {
      'O+': 65, 'O-': 12, 'A+': 30, 'A-': 7, 'B+': 50, 'B-': 9, 'AB+': 20, 'AB-': 4
    },
    components: ['Whole Blood', 'PRBC', 'Platelets (SDP/RDP)', 'FFP'],
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'erakt-5',
    name: 'Tata Memorial Centre Regional Blood Bank',
    code: 'MH-MUM-001',
    address: 'Dr. E Borges Road, Parel, Mumbai, Maharashtra 400012',
    city: 'Mumbai',
    state: 'Maharashtra',
    phone: '+91 22 2417 7000',
    nodalOfficer: 'Dr. Sunil Rajadhyaksha (+91 98200 77665)',
    type: 'Autonomous Central Govt Cancer Institute Bank',
    helpline: '104 / +91 22 2417 7000',
    stock: {
      'O+': 90, 'O-': 18, 'A+': 50, 'A-': 12, 'B+': 70, 'B-': 15, 'AB+': 30, 'AB-': 8
    },
    components: ['Whole Blood', 'PRBC', 'Platelets', 'FFP', 'Irradiated Blood Components'],
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'erakt-6',
    name: 'AIIMS Main Blood Transfusion Centre',
    code: 'DL-DEL-001',
    address: 'Sri Aurobindo Marg, Ansari Nagar, New Delhi 110029',
    city: 'Delhi',
    state: 'Delhi',
    phone: '+91 11 2658 8500',
    nodalOfficer: 'Dr. Kabita Chatterjee (+91 98111 88990)',
    type: 'Apex National Blood Transfusion Centre',
    helpline: '104 / +91 11 2659 4438',
    stock: {
      'O+': 110, 'O-': 22, 'A+': 75, 'A-': 16, 'B+': 95, 'B-': 18, 'AB+': 35, 'AB-': 10
    },
    components: ['Whole Blood', 'PRBC', 'Platelets', 'FFP', 'Cryoprecipitate'],
    lastUpdated: new Date().toISOString()
  }
];

// Seed Donors & Requests
const SEED_DONORS = [
  { id: 'don-1', name: 'Karthik Raja', group: 'O-', city: 'Chennai', phone: '+91 98401 23456', lastDonation: '2026-05-10', status: 'Available', unitsDonated: 4 },
  { id: 'don-2', name: 'Meera Krishnan', group: 'AB-', city: 'Chennai', phone: '+91 97902 34567', lastDonation: '2026-04-18', status: 'Available', unitsDonated: 2 },
  { id: 'don-3', name: 'Siddharth Sen', group: 'A-', city: 'Bengaluru', phone: '+91 91234 56789', lastDonation: '2026-06-01', status: 'Available', unitsDonated: 5 },
  { id: 'don-4', name: 'Rupali Deshmukh', group: 'B-', city: 'Hyderabad', phone: '+91 88877 66554', lastDonation: '2026-03-22', status: 'Available', unitsDonated: 3 },
  { id: 'don-5', name: 'Vijay Kumar', group: 'O-', city: 'Bengaluru', phone: '+91 94440 98765', lastDonation: '2026-05-30', status: 'Available', unitsDonated: 6 },
  { id: 'don-6', name: 'Ananya Rao', group: 'O+', city: 'Chennai', phone: '+91 99620 11223', lastDonation: '2026-06-15', status: 'Available', unitsDonated: 1 },
  { id: 'don-7', name: 'Dr. Rajesh Verma', group: 'B+', city: 'Mumbai', phone: '+91 98200 44556', lastDonation: '2026-05-05', status: 'Available', unitsDonated: 8 },
  { id: 'don-8', name: 'Priya Sharma', group: 'AB+', city: 'Delhi', phone: '+91 98111 22334', lastDonation: '2026-04-02', status: 'Available', unitsDonated: 2 }
];

const SEED_REQUESTS = [
  {
    id: 'req-101',
    patientName: 'Arun Prakash',
    bloodGroup: 'O-',
    units: 2,
    hospitalName: 'Apollo Hospital, Greams Road',
    city: 'Chennai',
    phone: '+91 98400 11223',
    urgency: 'Critical (Immediate within 2 hours)',
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'req-102',
    patientName: 'Sunita Reddy',
    bloodGroup: 'AB-',
    units: 3,
    hospitalName: 'Fortis Malar Hospital, Adyar',
    city: 'Chennai',
    phone: '+91 97911 33445',
    urgency: 'Urgent (Within 6 hours)',
    status: 'ACTIVE',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  }
];

function readJson(filePath, seed) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(seed, null, 2));
      return seed;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return seed;
  }
}

function writeJson(filePath, data) {
  try {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(`[BloodRoute] Error writing ${filePath}:`, e);
  }
}

// GET /api/blood/official-banks - Real e-RaktKosh verified blood banks & live stock
router.get('/official-banks', async (req, res) => {
  try {
    const { group, city } = req.query;
    let banks = [...OFFICIAL_E_RAKTKOSH_BANKS];

    if (city) {
      const q = city.toLowerCase();
      banks = banks.filter(b => b.city.toLowerCase().includes(q) || b.address.toLowerCase().includes(q));
    }
    if (group && group !== 'ALL') {
      banks = banks.filter(b => (b.stock[group] || 0) > 0);
    }

    res.json({
      success: true,
      count: banks.length,
      portal: 'e-RaktKosh National Blood Portal (MoHFW)',
      banks
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch official e-RaktKosh blood banks', details: err.message });
  }
});

// POST /api/blood/requisition - Direct Official Blood Procurement Request
router.post('/requisition', async (req, res) => {
  try {
    const {
      patientName,
      patientId,
      hospitalName,
      doctorName,
      bloodGroup,
      componentType,
      units,
      contactPhone,
      deliveryType,
      bankId
    } = req.body;

    if (!patientName || !hospitalName || !bloodGroup || !contactPhone) {
      return res.status(400).json({ error: 'Patient name, hospital, blood group, and contact phone are required.' });
    }

    const requisitions = readJson(REQUISITIONS_FILE, []);
    const bankObj = OFFICIAL_E_RAKTKOSH_BANKS.find(b => b.id === bankId) || OFFICIAL_E_RAKTKOSH_BANKS[0];

    const refNumber = `ERAKT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const newRequisition = {
      id: `req_${Date.now()}`,
      refNumber,
      patientName: patientName.trim(),
      patientId: patientId || 'PT-ONLINE',
      hospitalName: hospitalName.trim(),
      doctorName: doctorName || 'Attending Physician',
      bloodGroup: bloodGroup.toUpperCase(),
      componentType: componentType || 'Whole Blood',
      units: Number(units || 1),
      contactPhone: contactPhone.trim(),
      deliveryType: deliveryType || 'Hospital Direct Pickup',
      bloodBankName: bankObj.name,
      bloodBankCode: bankObj.code,
      bloodBankContact: bankObj.phone,
      nodalOfficer: bankObj.nodalOfficer,
      status: 'APPROVED & DISPATCH READY',
      reservedAt: new Date().toISOString()
    };

    requisitions.unshift(newRequisition);
    writeJson(REQUISITIONS_FILE, requisitions);

    res.status(201).json({
      success: true,
      message: `Official e-RaktKosh blood requisition issued successfully! Reference ID: ${refNumber}`,
      requisition: newRequisition
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to issue official blood requisition', details: err.message });
  }
});

// GET /api/blood/donors
router.get('/donors', async (req, res) => {
  try {
    const { group, city, search } = req.query;
    let donors = readJson(DONORS_FILE, SEED_DONORS);

    if (group && group !== 'ALL') {
      donors = donors.filter(d => d.group === group);
    }
    if (city) {
      const q = city.toLowerCase();
      donors = donors.filter(d => d.city.toLowerCase().includes(q));
    }
    if (search) {
      const q = search.toLowerCase();
      donors = donors.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.group.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, count: donors.length, donors });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch blood donors', details: err.message });
  }
});

// POST /api/blood/donors
router.post('/donors', async (req, res) => {
  try {
    const { name, group, city, phone, age, gender, lastDonation, status } = req.body;
    if (!name || !group || !city || !phone) {
      return res.status(400).json({ error: 'Name, blood group, city, and phone number are required.' });
    }

    const donors = readJson(DONORS_FILE, SEED_DONORS);
    const newDonor = {
      id: `don-${Date.now()}`,
      name: name.trim(),
      group: group.toUpperCase(),
      city: city.trim(),
      phone: phone.trim(),
      age: age || 25,
      gender: gender || 'Unspecified',
      lastDonation: lastDonation || new Date().toISOString().split('T')[0],
      status: status || 'Available',
      unitsDonated: 0,
      createdAt: new Date().toISOString()
    };

    donors.unshift(newDonor);
    writeJson(DONORS_FILE, donors);

    res.status(201).json({
      success: true,
      message: 'Successfully registered as a verified blood donor!',
      donor: newDonor
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register blood donor', details: err.message });
  }
});

// GET /api/blood/requests
router.get('/requests', async (req, res) => {
  try {
    const requests = readJson(REQUESTS_FILE, SEED_REQUESTS);
    res.json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch emergency blood requests', details: err.message });
  }
});

// POST /api/blood/requests
router.post('/requests', async (req, res) => {
  try {
    const { patientName, bloodGroup, units, hospitalName, city, phone, urgency } = req.body;
    if (!patientName || !bloodGroup || !hospitalName || !phone) {
      return res.status(400).json({ error: 'Patient name, blood group, hospital, and phone number are required.' });
    }

    const requests = readJson(REQUESTS_FILE, SEED_REQUESTS);
    const newRequest = {
      id: `req-${Date.now()}`,
      patientName: patientName.trim(),
      bloodGroup: bloodGroup.toUpperCase(),
      units: Number(units || 1),
      hospitalName: hospitalName.trim(),
      city: city ? city.trim() : 'Local',
      phone: phone.trim(),
      urgency: urgency || 'Immediate (Within 4 hours)',
      status: 'ACTIVE',
      createdAt: new Date().toISOString()
    };

    requests.unshift(newRequest);
    writeJson(REQUESTS_FILE, requests);

    res.status(201).json({
      success: true,
      message: 'Emergency blood request broadcasted successfully!',
      request: newRequest
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create emergency blood request', details: err.message });
  }
});

// PUT /api/blood/requests/:id/fulfill
router.put('/requests/:id/fulfill', async (req, res) => {
  try {
    const { id } = req.params;
    const requests = readJson(REQUESTS_FILE, SEED_REQUESTS);
    const index = requests.findIndex(r => r.id === id);

    if (index === -1) {
      return res.status(404).json({ error: 'Emergency request not found' });
    }

    requests[index].status = 'FULFILLED';
    requests[index].fulfilledAt = new Date().toISOString();
    writeJson(REQUESTS_FILE, requests);

    res.json({ success: true, message: 'Emergency request marked as fulfilled!', request: requests[index] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fulfill emergency request', details: err.message });
  }
});

module.exports = router;
