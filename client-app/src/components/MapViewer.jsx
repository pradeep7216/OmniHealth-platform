import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, AlertTriangle, PhoneCall, ShieldAlert, Heart, Building2, Stethoscope, Pill, Video, Share2, Loader2, Globe, Clock, Phone, ExternalLink, Star, Bed, Search, X, Droplet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

const CATEGORY_COLORS = {
  Hospital: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20', icon: Building2, dot: 'bg-red-500' },
  Clinic: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', icon: Stethoscope, dot: 'bg-blue-500' },
  PHC: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', icon: Heart, dot: 'bg-emerald-500' },
  Pharmacy: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20', icon: Pill, dot: 'bg-purple-500' },
  'Blood Bank': { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/20', icon: Droplet, dot: 'bg-indigo-500' }
};

export default function MapViewer({ riskLevel = 'Low Risk', userLat = 13.0827, userLng = 80.2707, resolvedPlace = '', locationMethod = '', initialCategory = 'All' }) {
  const navigate = useNavigate();
  const [facilities, setFacilities] = useState([]);
  const [searchRadius, setSearchRadius] = useState(10);
  const [selectedFacility, setSelectedFacility] = useState(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState(initialCategory);
  const [hospitalSearchQuery, setHospitalSearchQuery] = useState('');

  useEffect(() => {
    setActiveCategoryFilter(initialCategory);
  }, [initialCategory]);
  const [loading, setLoading] = useState(true);
  const [locationSent, setLocationSent] = useState(false);
  const [osmCount, setOsmCount] = useState(0);
  const [platformCount, setPlatformCount] = useState(0);
  const [searchRadiusKm, setSearchRadiusKm] = useState(10);
  const listRef = useRef(null);

  useEffect(() => {
    const classifyFacility = (f) => {
      const nameLower = f.name?.toLowerCase() || '';
      const specLower = f.specialty?.toLowerCase() || '';
      const typeLower = f.type?.toLowerCase() || '';
      
      if (typeLower === 'blood bank' || nameLower.includes('blood') || specLower.includes('blood')) {
        return 'Blood Bank';
      }
      if (nameLower.includes('phc') || nameLower.includes('primary health')) {
        return 'PHC';
      }
      if (nameLower.includes('pharmacy') || specLower.includes('pharmacy') || specLower.includes('chemist')) {
        return 'Pharmacy';
      }
      if (
        nameLower.includes('clinic') || 
        nameLower.includes('dr.') || 
        nameLower.includes('dr ') || 
        nameLower.includes('nutrition') || 
        nameLower.includes('wellness') || 
        specLower.includes('nutritionist') || 
        specLower.includes('dietitian') || 
        specLower.includes('psychiatrist') || 
        specLower.includes('psychologist') || 
        specLower.includes('physician')
      ) {
        return 'Clinic';
      }
      return 'Hospital';
    };

    const fetchNearbyHospitals = async () => {
      try {
        setLoading(true);

        // Fetch REAL hospitals from OpenStreetMap via our backend endpoint
        const radiusMeters = searchRadiusKm * 1000;
        const data = await api.nearbyHospitals(userLat, userLng, radiusMeters);

        let allFacilities = data.facilities || [];

        // Apply classification mapping to all facilities
        allFacilities = allFacilities.map(f => ({
          ...f,
          type: classifyFacility(f)
        }));

        // Re-sort by distance
        allFacilities.sort((a, b) => (a.distanceKm || 999) - (b.distanceKm || 999));

        setFacilities(allFacilities);
        setOsmCount(data.osmResults || 0);
        setPlatformCount(data.platformResults || 0);
        setSearchRadius(data.radiusMeters ? Math.round(data.radiusMeters / 1000) : searchRadiusKm);

        if (allFacilities.length > 0) {
          setSelectedFacility(allFacilities[0]);
        } else {
          setSelectedFacility(null);
        }
      } catch (err) {
        console.error('Error loading nearby hospitals:', err);

        // Fallback: load seed clinics
        try {
          const fallbackData = await api.getDoctors();
          const rawList = (fallbackData.clinics || []).map(item => {
            const d = calculateDistance(userLat, userLng, item.lat || 13.0827, item.lng || 80.2707);
            const classified = { ...item, distanceKm: d, source: 'platform' };
            classified.type = classifyFacility(classified);
            return classified;
          });
          rawList.sort((a, b) => a.distanceKm - b.distanceKm);
          setFacilities(rawList);
          if (rawList.length > 0) setSelectedFacility(rawList[0]);
        } catch {
          setFacilities([]);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchNearbyHospitals();
  }, [userLat, userLng, searchRadiusKm]);

  // Haversine distance
  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1));
  }

  const handleNavigateRoute = (facility) => {
    const targetFacility = facility || selectedFacility;
    if (!targetFacility) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const url = `https://www.google.com/maps/dir/?api=1&origin=${pos.coords.latitude},${pos.coords.longitude}&destination=${targetFacility.lat},${targetFacility.lng}`;
          window.open(url, '_blank');
        },
        () => {
          const url = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${targetFacility.lat},${targetFacility.lng}`;
          window.open(url, '_blank');
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${targetFacility.lat},${targetFacility.lng}`;
      window.open(url, '_blank');
    }
  };

  const handleNotifyEmergencyContact = () => {
    const mapsLink = `https://maps.google.com/?q=${userLat},${userLng}`;
    const text = encodeURIComponent(`EMERGENCY HEALTH ALERT: I need medical assistance. My live GPS location: ${mapsLink}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
    setLocationSent(true);
    setTimeout(() => setLocationSent(false), 4000);
  };

  const isEmergency = riskLevel.toLowerCase().includes('high') || riskLevel.toLowerCase().includes('emergency');

  const displayedFacilities = facilities.filter(f => {
    const matchesCategory = activeCategoryFilter === 'All' || (f.type || 'Hospital').toLowerCase() === activeCategoryFilter.toLowerCase();
    const query = hospitalSearchQuery.trim().toLowerCase();
    if (!query) return matchesCategory;

    const nameMatch = f.name && f.name.toLowerCase().includes(query);
    const specMatch = f.specialty && f.specialty.toLowerCase().includes(query);
    const addrMatch = f.address && f.address.toLowerCase().includes(query);
    const opMatch = f.operator && f.operator.toLowerCase().includes(query);

    return matchesCategory && (nameMatch || specMatch || addrMatch || opMatch);
  });

  const categoryCounts = {
    All: facilities.length,
    Hospital: facilities.filter(f => f.type === 'Hospital').length,
    Clinic: facilities.filter(f => f.type === 'Clinic').length,
    PHC: facilities.filter(f => f.type === 'PHC').length,
    Pharmacy: facilities.filter(f => f.type === 'Pharmacy').length,
    'Blood Bank': facilities.filter(f => f.type === 'Blood Bank').length
  };

  return (
    <div className="space-y-4">
      {/* Search Header Banner */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center space-x-3">
          <div className="bg-medical-600/20 p-2.5 rounded-xl border border-medical-500/30 text-medical-400">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Nearby Medical Facilities & Hospitals
              {resolvedPlace && (
                <span className="text-sky-400 font-normal ml-2 text-xs">— {resolvedPlace}</span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400">
              Search radius: <strong className="text-white">{searchRadius} km</strong>
              {osmCount > 0 && (
                <span className="ml-2 text-emerald-400">• {osmCount} real hospitals from OpenStreetMap</span>
              )}
              {platformCount > 0 && (
                <span className="ml-2 text-sky-400">• {platformCount} platform doctors</span>
              )}
            </p>
          </div>
        </div>

        {/* Radius Selector */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 font-bold">RADIUS:</span>
          {[5, 10, 20, 50].map(r => (
            <button
              key={r}
              onClick={() => setSearchRadiusKm(r)}
              className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all border ${
                searchRadiusKm === r
                  ? 'bg-medical-600 text-white border-medical-500'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {r} km
            </button>
          ))}
        </div>
      </div>

      {/* Hospital / Clinic Specific Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-sky-400 pointer-events-none" />
        <input
          type="text"
          value={hospitalSearchQuery}
          onChange={(e) => setHospitalSearchQuery(e.target.value)}
          placeholder="Filter hospitals by name, specialty, or street (e.g. Apollo, Eye Care, Cardiac, Fortis)..."
          className="w-full bg-slate-950/80 text-white border border-slate-700/80 rounded-xl pl-10 pr-10 py-2.5 text-xs font-semibold outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 placeholder:text-slate-400 shadow-inner"
        />
        {hospitalSearchQuery && (
          <button
            onClick={() => setHospitalSearchQuery('')}
            className="absolute right-3 top-2.5 text-slate-400 hover:text-white p-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-all"
            title="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filters Pill Row */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none text-xs">
        {['All', 'Hospital', 'Clinic', 'PHC', 'Pharmacy', 'Blood Bank'].map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all border whitespace-nowrap flex items-center gap-1.5 ${
              activeCategoryFilter === cat
                ? 'bg-medical-600 text-white border-medical-500 shadow-md'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {cat !== 'All' && (
              <span className={`w-2 h-2 rounded-full ${CATEGORY_COLORS[cat]?.dot || 'bg-slate-500'}`} />
            )}
            {cat}
            <span className="text-[9px] opacity-70">({categoryCounts[cat]})</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Facilities List Column */}
        <div ref={listRef} className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
          {loading ? (
            <div className="text-center py-12 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-sky-400 mx-auto" />
              <p className="text-slate-500 text-xs">Searching real hospitals & clinics nearby...</p>
              <p className="text-slate-600 text-[10px]">Fetching from OpenStreetMap database...</p>
            </div>
          ) : displayedFacilities.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
              <p className="text-xs text-slate-400">
                No {activeCategoryFilter !== 'All' ? activeCategoryFilter : ''} facilities found within {searchRadius} km.
              </p>
              <button
                onClick={() => setSearchRadiusKm(prev => Math.min(prev * 2, 50))}
                className="text-xs font-bold text-sky-400 hover:text-sky-300 underline"
              >
                Expand search radius to {Math.min(searchRadiusKm * 2, 50)} km →
              </button>
            </div>
          ) : (
            displayedFacilities.map(fac => {
              const catInfo = CATEGORY_COLORS[fac.type || 'Hospital'] || CATEGORY_COLORS.Hospital;
              const IconComp = catInfo.icon;
              const isSelected = selectedFacility?.id === fac.id;

              return (
                <div
                  key={fac.id}
                  onClick={() => setSelectedFacility(fac)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-slate-900 border-medical-500 shadow-lg'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2.5 flex-1 min-w-0">
                      <div className={`p-2 rounded-xl ${catInfo.bg} ${catInfo.text} border ${catInfo.border} shrink-0`}>
                        <IconComp className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-white truncate">{fac.name}</h4>
                        <span className="text-[10px] text-slate-400">
                          {fac.specialty || 'General Care'}
                          {fac.source === 'openstreetmap' && (
                            <span className="ml-1 text-emerald-500/70">• OSM</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-extrabold text-white bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-lg whitespace-nowrap shadow-sm ml-2 shrink-0">
                      {fac.distanceKm} km
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 line-clamp-1">{fac.address}</p>

                  <div className="flex items-center justify-between text-[10px] pt-1">
                    <div className="flex items-center gap-3">
                      <span className="text-yellow-400 font-bold flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-yellow-400" /> {fac.rating || '4.5'}
                      </span>
                      {fac.emergency && (
                        <span className="text-red-400 font-bold">🚑 Emergency</span>
                      )}
                      {fac.beds && (
                        <span className="text-slate-500 flex items-center gap-0.5">
                          <Bed className="w-2.5 h-2.5" /> {fac.beds} beds
                        </span>
                      )}
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleNavigateRoute(fac); }}
                      className="text-medical-400 hover:text-medical-300 font-bold flex items-center space-x-1"
                    >
                      <Navigation className="h-3 w-3" />
                      <span>Directions</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Directions, Tips, & Immediate Alternatives Column */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Selected Facility Detail Box */}
          {selectedFacility && (
            <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-extrabold text-white">{selectedFacility.name}</h3>
                    {selectedFacility.source === 'openstreetmap' && (
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold">
                        VERIFIED OSM
                      </span>
                    )}
                    {selectedFacility.emergency && (
                      <span className="text-[9px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-md font-bold">
                        🚑 EMERGENCY
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{selectedFacility.address}</p>
                  {selectedFacility.operator && (
                    <p className="text-[10px] text-slate-500 mt-0.5">Operated by: {selectedFacility.operator}</p>
                  )}
                </div>
                <button
                  onClick={() => handleNavigateRoute(selectedFacility)}
                  type="button"
                  className="bg-medical-600 hover:bg-medical-500 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center space-x-2 transition-all shadow-lg cursor-pointer active:scale-95 shrink-0 ml-3"
                  title="Navigate Route (Requests Live GPS)"
                >
                  <Navigation className="h-4 w-4" />
                  <span>Navigate Route</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                  <span className="text-[9px] text-slate-500 font-bold uppercase block">Distance</span>
                  <strong className="text-white text-sm">{selectedFacility.distanceKm} km</strong>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                  <span className="text-[9px] text-slate-500 font-bold uppercase block">Travel ETA</span>
                  <strong className="text-white text-sm">{Math.round(selectedFacility.distanceKm * 2.5)} mins</strong>
                </div>
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                  <span className="text-[9px] text-slate-500 font-bold uppercase block">Contact</span>
                  {selectedFacility.contact ? (
                    <a href={`tel:${selectedFacility.contact}`} className="text-emerald-400 text-sm font-bold hover:underline flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {selectedFacility.contact}
                    </a>
                  ) : (
                    <span className="text-slate-500 text-sm">N/A</span>
                  )}
                </div>
                <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl">
                  <span className="text-[9px] text-slate-500 font-bold uppercase block">
                    {selectedFacility.beds ? 'Beds' : 'Rating'}
                  </span>
                  {selectedFacility.beds ? (
                    <strong className="text-white text-sm">{selectedFacility.beds} beds</strong>
                  ) : (
                    <strong className="text-yellow-400 text-sm flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-yellow-400" /> {selectedFacility.rating || '4.5'}
                    </strong>
                  )}
                </div>
              </div>

              {/* Extra info row */}
              <div className="flex flex-wrap items-center gap-3 text-[10px]">
                {selectedFacility.openHours && (
                  <span className="flex items-center gap-1 text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                    <Clock className="w-3 h-3" /> {selectedFacility.openHours}
                  </span>
                )}
                {selectedFacility.website && (
                  <a
                    href={selectedFacility.website}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-sky-400 hover:text-sky-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800"
                  >
                    <ExternalLink className="w-3 h-3" /> Website
                  </a>
                )}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${selectedFacility.lat},${selectedFacility.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800"
                >
                  <Globe className="w-3 h-3" /> View on Google Maps
                </a>
              </div>
            </div>
          )}

          {/* 3 Immediate Alternative Actions Card */}
          <div className="glass-panel rounded-2xl p-5 border border-slate-800 space-y-3 bg-slate-900/90 shadow-xl">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">Immediate Care Alternatives:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => navigate('/telemedicine')}
                className="bg-gradient-to-r from-sky-600 to-sky-500 hover:from-sky-500 hover:to-sky-400 text-white text-xs font-extrabold py-3.5 px-4 rounded-xl flex flex-col items-center justify-center space-y-1.5 transition-all shadow-lg shadow-sky-500/20 border border-sky-400/30 hover:scale-[1.02] cursor-pointer"
              >
                <Video className="h-4 w-4 text-white" />
                <span>Book Telemedicine Video Call</span>
              </button>

              <button
                onClick={() => setActiveCategoryFilter('Pharmacy')}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-extrabold py-3.5 px-4 rounded-xl flex flex-col items-center justify-center space-y-1.5 transition-all shadow-lg shadow-purple-500/20 border border-purple-400/30 hover:scale-[1.02] cursor-pointer"
              >
                <Pill className="h-4 w-4 text-white" />
                <span>Locate Nearby Pharmacies</span>
              </button>

              <button
                onClick={handleNotifyEmergencyContact}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold py-3.5 px-4 rounded-xl flex flex-col items-center justify-center space-y-1.5 transition-all shadow-lg shadow-emerald-500/20 border border-emerald-400/30 hover:scale-[1.02] cursor-pointer"
              >
                <Share2 className="h-4 w-4 text-white" />
                <span>{locationSent ? 'Alert Dispatched! ✅' : 'Notify Contact with Live GPS'}</span>
              </button>
            </div>
          </div>

          {/* Tips & Precautions Travel Advisory Card */}
          <div className={`rounded-2xl p-5 border space-y-3 ${
            isEmergency 
              ? 'bg-red-950/40 border-red-900/50 text-red-200' 
              : 'bg-slate-900/60 border-slate-800 text-slate-200'
          }`}>
            <div className="flex items-center space-x-2">
              {isEmergency ? (
                <ShieldAlert className="h-5 w-5 text-red-400 shrink-0" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
              )}
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                {isEmergency ? 'Emergency Travel Precautions' : 'Self-Care & Travel Guidance'}
              </h4>
            </div>

            {isEmergency ? (
              <div className="space-y-2 text-xs leading-relaxed">
                <p className="font-semibold text-red-300">
                  ⚠️ High Risk Detected: Call National Emergency Ambulance Service immediately if self-driving is unsafe.
                </p>
                <div className="flex items-center space-x-3 bg-red-950 p-3 rounded-xl border border-red-800/40">
                  <PhoneCall className="h-5 w-5 text-red-400 animate-pulse" />
                  <div>
                    <span className="text-[10px] text-red-300 font-bold uppercase block">National Ambulance Service</span>
                    <a href="tel:108" className="text-lg font-black text-white hover:underline">108 (Call Now)</a>
                  </div>
                </div>
                <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px] pt-1">
                  <li>Call ahead to the hospital so emergency room triage staff prepare before arrival.</li>
                  <li>Do NOT self-drive if experiencing chest discomfort, fainting, or severe bleeding.</li>
                  <li>Visit the nearest Primary Health Center (PHC) first if main hospital travel time exceeds 45 mins.</li>
                </ul>
              </div>
            ) : (
              <div className="space-y-2 text-xs leading-relaxed">
                <p className="text-slate-300">
                  Stay hydrated, rest comfortably, and avoid strenuous physical exertion while traveling to your appointment.
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                  <li>Keep your previous clinical reports and prescriptions handy.</li>
                  <li>Consider booking a Telemedicine video consultation if travel is delayed.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
