import React, { useState, useEffect, useCallback, useRef } from 'react';
import { MapPin, Navigation, Search, Building2, Stethoscope, Heart, Pill, ShieldCheck, Tag, Droplet, PhoneCall, Loader2, LocateFixed, Globe, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import MapViewer from '../components/MapViewer';
import { api } from '../utils/api';

export default function FindCareNearby() {
  const { t } = useTranslation();
  const [searchInput, setSearchInput] = useState('');
  const [userCoords, setUserCoords] = useState(null); // null = not detected yet
  const [selectedMapCategory, setSelectedMapCategory] = useState('All');
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [locationStatus, setLocationStatus] = useState('');
  const [locationMethod, setLocationMethod] = useState(''); // 'gps' | 'search' | 'default'
  const [resolvedPlace, setResolvedPlace] = useState('');
  const [geocodeSuggestions, setGeocodeSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [locationPermissionDenied, setLocationPermissionDenied] = useState(false);
  const suggestionsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ─── GPS Location Detection ────────────────────────────────
  const requestUserLocation = useCallback(() => {
    setIsLocating(true);
    setLocationStatus('📡 Requesting browser location permission...');
    setGeocodeSuggestions([]);
    setShowSuggestions(false);

    if (!navigator.geolocation) {
      setIsLocating(false);
      setLocationStatus('⚠️ Geolocation is not supported by this browser.');
      setLocationPermissionDenied(true);
      setTimeout(() => setLocationStatus(''), 5000);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserCoords({ lat, lng });
        setLocationMethod('gps');
        setLocationPermissionDenied(false);

        // Reverse geocode to show location name
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`,
            { headers: { 'User-Agent': 'SmartHealthPrediction/1.0', 'Accept-Language': 'en' } }
          );
          const data = await resp.json();
          const addr = data.address || {};
          const place = [addr.suburb || addr.neighbourhood || '', addr.city || addr.town || addr.village || '', addr.state || ''].filter(Boolean).join(', ');
          setResolvedPlace(place || `${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          setLocationStatus(`📍 GPS detected: ${place || `${lat.toFixed(4)}, ${lng.toFixed(4)}`}`);
        } catch {
          setResolvedPlace(`${lat.toFixed(4)}, ${lng.toFixed(4)}`);
          setLocationStatus(`📍 GPS location detected!`);
        }

        setIsLocating(false);
        setTimeout(() => setLocationStatus(''), 6000);
      },
      (err) => {
        console.warn('Geolocation permission denied or error:', err);
        setIsLocating(false);
        setLocationPermissionDenied(true);
        setLocationStatus('⚠️ Location permission denied. Please search by pincode or address below.');
        setTimeout(() => setLocationStatus(''), 8000);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  // Auto-prompt location on mount
  useEffect(() => {
    requestUserLocation();
  }, [requestUserLocation]);

  // ─── Geocode Search (pincode / address / city) ─────────────
  const handleSearch = async (e) => {
    e?.preventDefault();
    const query = searchInput.trim();
    if (!query) return;

    setIsSearching(true);
    setLocationStatus(`🔍 Searching for "${query}"...`);
    setGeocodeSuggestions([]);
    setShowSuggestions(false);

    try {
      const result = await api.geocodeLocation(query);

      if (result.locations && result.locations.length > 0) {
        if (result.locations.length === 1) {
          // Single result → apply directly
          const loc = result.locations[0];
          applyGeocodedLocation(loc);
        } else {
          // Multiple results → show suggestions dropdown
          setGeocodeSuggestions(result.locations);
          setShowSuggestions(true);
          setLocationStatus(`Found ${result.locations.length} locations. Select one below.`);
        }
      } else {
        setLocationStatus('❌ No results found. Try a different pincode, city, or address.');
        setTimeout(() => setLocationStatus(''), 5000);
      }
    } catch (err) {
      console.error('Geocode search error:', err);
      setLocationStatus('❌ Search failed. Please try again.');
      setTimeout(() => setLocationStatus(''), 5000);
    } finally {
      setIsSearching(false);
    }
  };

  const applyGeocodedLocation = (loc) => {
    setUserCoords({ lat: loc.lat, lng: loc.lng });
    setLocationMethod('search');
    const place = loc.city && loc.state ? `${loc.city}, ${loc.state}` : loc.displayName?.split(',').slice(0, 3).join(',');
    setResolvedPlace(place || loc.displayName);
    setLocationStatus(`📍 Showing hospitals near: ${place || loc.displayName}`);
    setShowSuggestions(false);
    setGeocodeSuggestions([]);
    setTimeout(() => setLocationStatus(''), 6000);
  };

  // ─── Live autocomplete as user types (debounced) ───────────
  useEffect(() => {
    const query = searchInput.trim();
    if (query.length < 3) {
      setGeocodeSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const result = await api.geocodeLocation(query);
        if (result.locations && result.locations.length > 0) {
          setGeocodeSuggestions(result.locations);
          setShowSuggestions(true);
        }
      } catch {
        // silent fail for autocomplete
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-955 to-slate-900 space-y-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-3">
              <div className="bg-sky-500/10 p-2 rounded-xl text-sky-400 border border-sky-500/20">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide">
                  {t('nav.find_care')}
                </h1>
                <p className="text-xs text-slate-400">
                  Explore nearby hospitals, specialty clinics, primary health centers (PHC), 24/7 pharmacies, and emergency blood donors.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <button
              onClick={requestUserLocation}
              type="button"
              disabled={isLocating}
              className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl shadow transition-all shrink-0 flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50"
              title="Detect my GPS location"
            >
              {isLocating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LocateFixed className="w-4 h-4" />
              )}
              {isLocating ? 'Detecting Location...' : 'Detect My GPS Location'}
            </button>
          </div>
        </div>

        {/* Search Bar - Pincode / Address / City */}
        <div ref={suggestionsRef} className="relative z-50">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter pincode (e.g., 600020), city (e.g., Hyderabad), or full address..."
                className="w-full bg-white text-slate-900 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 placeholder:text-slate-400 placeholder:font-normal"
              />
            </div>
            <button
              type="submit"
              disabled={isSearching || !searchInput.trim()}
              className="bg-medical-600 hover:bg-medical-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow transition-all shrink-0 flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
              {isSearching ? 'Searching...' : 'Search Hospitals'}
            </button>
          </form>

          {/* Autocomplete Suggestions Dropdown */}
          {showSuggestions && geocodeSuggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-2xl z-50 max-h-72 overflow-y-auto custom-scrollbar">
              <div className="px-4 py-2.5 text-[10px] text-slate-400 font-extrabold uppercase border-b border-slate-800 bg-slate-950/40 rounded-t-2xl">
                Select a location ({geocodeSuggestions.length} results)
              </div>
              {geocodeSuggestions.map((loc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => applyGeocodedLocation(loc)}
                  className="w-full text-left px-4 py-3.5 hover:bg-slate-800/80 border-b border-slate-800 last:border-b-0 last:rounded-b-2xl transition-all flex items-start gap-3 group"
                >
                  <MapPin className="w-4 h-4 text-sky-400 mt-0.5 shrink-0 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="text-xs font-bold text-slate-100 group-hover:text-white line-clamp-2">
                      {loc.displayName}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 group-hover:text-slate-300">
                      {[loc.city, loc.state, loc.postcode].filter(Boolean).join(' • ')}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status Message */}
        {locationStatus && (
          <div className={`flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl animate-pulse ${
            locationStatus.includes('❌') || locationStatus.includes('⚠️')
              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
          }`}>
            {locationStatus.includes('❌') || locationStatus.includes('⚠️') ? (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 shrink-0" />
            )}
            {locationStatus}
          </div>
        )}

        {/* Current Location Display */}
        {resolvedPlace && userCoords && (
          <div className="flex items-center gap-2 text-[11px] text-slate-300">
            <MapPin className="w-3 h-3 text-emerald-400" />
            <span>
              Currently showing results for: <strong className="text-white">{resolvedPlace}</strong>
              {locationMethod === 'gps' && <span className="text-emerald-400 ml-1">(GPS)</span>}
              {locationMethod === 'search' && <span className="text-sky-400 ml-1">(Search)</span>}
            </span>
          </div>
        )}

        {/* Location Permission Denied - Prominent CTA */}
        {locationPermissionDenied && !userCoords && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <AlertCircle className="w-4 h-4" />
              Location access was denied or unavailable
            </div>
            <p className="text-[11px] text-slate-400">
              To see hospitals near you, either <strong className="text-white">allow location access</strong> by clicking "Detect My GPS Location" above, 
              or <strong className="text-white">search by your pincode / area / city</strong> in the search bar.
            </p>
          </div>
        )}
      </div>

      {/* Emergency Blood & Plasma Donor Match Card */}
      <div className="rounded-3xl bg-slate-900 border-2 border-indigo-500/40 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-lg shadow-indigo-600/30 shrink-0">
            <Droplet className="w-6 h-6 fill-current" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-white">Verified Blood Banks Network</div>
            <div className="text-xs text-slate-350">Locate active blood stocks and hospital banks near me</div>
          </div>
        </div>

        <div className="flex gap-2 w-full sm:w-auto shrink-0 items-center">
          <button
            onClick={() => {
              setSelectedMapCategory('Blood Bank');
              const element = document.getElementById('interactive-map-section');
              if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            type="button"
            className="w-full sm:w-auto h-10 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-md shadow-indigo-600/10 transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" /> View Nearby Blood Banks
          </button>
        </div>
      </div>

      {/* Main Interactive Map & Facilities Component */}
      <div id="interactive-map-section" className="glass-panel rounded-3xl p-6 border border-slate-800 bg-slate-900">
        {userCoords ? (
          <MapViewer
            riskLevel="Low Risk"
            userLat={userCoords.lat}
            userLng={userCoords.lng}
            resolvedPlace={resolvedPlace}
            locationMethod={locationMethod}
            initialCategory={selectedMapCategory}
          />
        ) : (
          <div className="text-center py-16 space-y-4">
            <div className="w-16 h-16 mx-auto bg-sky-500/10 rounded-2xl flex items-center justify-center border border-sky-500/20">
              <MapPin className="w-8 h-8 text-sky-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Set Your Location to Find Hospitals</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Click <strong className="text-sky-400">"Detect My GPS Location"</strong> to auto-detect, or enter your <strong className="text-sky-400">pincode / address / city</strong> in the search bar above.
            </p>
            <button
              onClick={requestUserLocation}
              className="bg-sky-600 hover:bg-sky-500 text-white text-sm font-bold px-6 py-3 rounded-xl shadow-lg transition-all inline-flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <LocateFixed className="w-5 h-5" />
              Allow Location Access
            </button>
          </div>
        )}
      </div>





    </div>
  );
}
