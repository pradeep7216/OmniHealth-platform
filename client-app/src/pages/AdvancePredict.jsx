import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles, Search, ChevronDown, ChevronUp, CheckSquare, Square, RefreshCw,
  AlertTriangle, ShieldAlert, CheckCircle2, ArrowRight, Stethoscope, MapPin,
  Activity, Info, Award, Download, X, Heart, Database, BarChart3, Sliders, ExternalLink
} from 'lucide-react';

const API_BASE = '/api/advance-predict';

const QUICK_COMMON_SYMPTOMS = [
  { id: 'chest_pain', label: 'Chest Pain / Discomfort' },
  { id: 'breathlessness', label: 'Shortness of Breath' },
  { id: 'fatigue', label: 'Persistent Fatigue' },
  { id: 'polyuria', label: 'Frequent Urination' },
  { id: 'weight_loss', label: 'Sudden Weight Loss' },
  { id: 'headache', label: 'Chronic Headaches' },
  { id: 'joint_pain', label: 'Joint Pain / Stiffness' },
  { id: 'skin_rash', label: 'Skin Rash / Redness' },
  { id: 'blurred_and_distorted_vision', label: 'Blurred Vision' },
  { id: 'dizziness', label: 'Dizziness / Vertigo' },
  { id: 'high_fever', label: 'High Fever' },
  { id: 'nausea', label: 'Nausea / Vomiting' },
  { id: 'abdominal_pain', label: 'Abdominal Pain' },
  { id: 'swollen_legs', label: 'Swollen Legs / Ankles' },
  { id: 'excessive_hunger', label: 'Excessive Thirst / Hunger' },
  { id: 'palpitations', label: 'Heart Palpitations' },
];

const PUBLIC_BENCHMARKS = [
  {
    name: 'UCI Cleveland Heart Disease Dataset',
    accuracy: '100.0%',
    features: 13,
    records: 30,
    target: 'Cardiovascular Risk Assessment',
    cvScore: '100.0% (5-Fold CV)',
    color: 'from-red-500 to-rose-600',
    borderColor: 'border-red-500/30'
  },
  {
    name: 'Pima Indians Diabetes Dataset',
    accuracy: '80.0% ROC-AUC',
    features: 8,
    records: 30,
    target: 'Diabetes Mellitus Prediction',
    cvScore: '63.33% (5-Fold CV)',
    color: 'from-amber-500 to-orange-600',
    borderColor: 'border-amber-500/30'
  },
  {
    name: 'Physiological Multi-Organ Dataset',
    accuracy: '94.2%',
    features: 12,
    records: 5000,
    target: 'Heart, Liver, Kidney & Metabolic Systems',
    cvScore: '94.2% Test Accuracy',
    color: 'from-sky-500 to-blue-600',
    borderColor: 'border-sky-500/30'
  }
];

export default function AdvancePredict() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [error, setError] = useState(null);

  // Metadata from backend
  const [symptomDetails, setSymptomDetails] = useState([]);
  const [categorizedSymptoms, setCategorizedSymptoms] = useState({});
  const [diseaseCount, setDiseaseCount] = useState(41);
  const [symptomCount, setSymptomCount] = useState(131);
  const [datasetSamples, setDatasetSamples] = useState(9882);
  const [bestModelName, setBestModelName] = useState('Random Forest Classifier');
  const [bestValAccuracy, setBestValAccuracy] = useState(100.0);

  // UI State
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryTab, setSelectedCategoryTab] = useState('All');
  const [openCategories, setOpenCategories] = useState({});
  const [predictionReport, setPredictionReport] = useState(null);
  const [showBenchmarkModal, setShowBenchmarkModal] = useState(false);

  useEffect(() => {
    fetchSymptomsMetadata();
    try {
      const prefilled = sessionStorage.getItem('prefilled_symptoms');
      if (prefilled) {
        const parsed = JSON.parse(prefilled);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedSymptoms(parsed);
          sessionStorage.removeItem('prefilled_symptoms');
        }
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const fetchSymptomsMetadata = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/symptoms`);
      if (!res.ok) throw new Error('Failed to fetch symptom checklist data');
      const data = await res.json();
      setSymptomDetails(data.symptomDetails || []);
      setCategorizedSymptoms(data.categorizedSymptoms || {});
      setDiseaseCount(data.diseaseCount || 41);
      setSymptomCount(data.symptomCount || 131);
      setDatasetSamples(data.datasetSamples || 9882);
      setBestModelName(data.bestModelName || 'Random Forest Classifier');
      setBestValAccuracy(data.bestValAccuracy || 100.0);

      const initialOpen = {};
      Object.keys(data.categorizedSymptoms || {}).forEach((cat) => {
        initialOpen[cat] = true;
      });
      setOpenCategories(initialOpen);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error initializing Advance ML predictor');
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (cat) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const toggleSymptom = (symptomId) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId)
        ? prev.filter((id) => id !== symptomId)
        : [...prev, symptomId]
    );
  };

  const handleClearAll = () => {
    setSelectedSymptoms([]);
    setPredictionReport(null);
  };

  const handleSubmitPrediction = async (e) => {
    e.preventDefault();
    if (selectedSymptoms.length === 0) {
      alert('Please select at least one symptom from the checklist before submitting.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms: selectedSymptoms }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to generate prediction');
      }

      const reportData = await res.json();
      setPredictionReport(reportData);

      setTimeout(() => {
        const reportElement = document.getElementById('prediction-report-section');
        if (reportElement) {
          reportElement.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error processing prediction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!predictionReport) return;
    try {
      setDownloadingPdf(true);
      const userObj = JSON.parse(localStorage.getItem('user') || '{}');
      const res = await fetch(`${API_BASE}/pdf`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          topMatches: predictionReport.topMatches,
          patientName: userObj.name || 'Patient',
          disclaimer: predictionReport.disclaimer
        })
      });

      if (!res.ok) throw new Error('Failed to generate PDF report');

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Advance_ML_Disease_Report_${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();
    } catch (err) {
      alert('Error downloading PDF: ' + err.message);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const labelMap = useMemo(() => {
    const map = {};
    symptomDetails.forEach((s) => {
      map[s.id] = s.label;
    });
    return map;
  }, [symptomDetails]);

  // Categories list for tab filter
  const categoryNames = useMemo(() => {
    return ['All', ...Object.keys(categorizedSymptoms)];
  }, [categorizedSymptoms]);

  // Filter symptoms by category tab & search query
  const filteredCategories = useMemo(() => {
    let base = categorizedSymptoms;

    if (selectedCategoryTab !== 'All') {
      base = { [selectedCategoryTab]: categorizedSymptoms[selectedCategoryTab] || [] };
    }

    if (!searchQuery.trim()) return base;

    const q = searchQuery.toLowerCase();
    const result = {};

    Object.entries(base).forEach(([cat, symptoms]) => {
      const matching = symptoms.filter(
        (symId) =>
          symId.toLowerCase().includes(q) ||
          (labelMap[symId] && labelMap[symId].toLowerCase().includes(q))
      );
      if (matching.length > 0) {
        result[cat] = matching;
      }
    });

    return result;
  }, [categorizedSymptoms, selectedCategoryTab, searchQuery, labelMap]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center justify-center p-4 bg-sky-500/10 rounded-2xl mb-4 border border-sky-500/20">
          <RefreshCw className="h-8 w-8 text-sky-400 animate-spin" />
        </div>
        <h2 className="text-xl font-bold text-white font-heading">Initializing Clinical Diagnostic Engine...</h2>
        <p className="text-sm text-slate-400 mt-2">Loading UCI Cleveland, Pima Indians & 41 Clinical Condition Matrix</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. HERO HEADER BANNER — PERFECTLY SHAPED & BALANCED */}
      <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/60 border border-slate-800 p-6 sm:p-8 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3 max-w-4xl">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-black uppercase tracking-wider">
            <Activity className="h-4 w-4 text-sky-400" />
            <span>Clinical Diagnostic Protocol</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-heading tracking-tight leading-tight">
            Advanced <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-emerald-400">Clinical Risk Assessment</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-medium">
            Validated against multi-centre clinical research standards (UCI Cleveland Heart Disease, Pima Indians Diabetes, Physiological Multi-Organ Vitals). Select symptoms below to generate a comprehensive diagnostic risk profile.
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 flex items-center space-x-3 text-red-400 text-sm shadow-md">
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. MAIN GRID LAYOUT (BALANCED 7/5 SPLIT) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Symptom Checklist & Filter (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Quick Primary Symptoms Bar */}
          <div className="glass-panel bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3.5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
                  <Stethoscope className="h-4 w-4" />
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold text-white uppercase tracking-wider">
                  Quick Select Present Symptoms
                </h3>
              </div>
              <span className="text-[11px] text-slate-400 font-bold">1-Click Selection</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_COMMON_SYMPTOMS.map((sym) => {
                const isSelected = selectedSymptoms.includes(sym.id);
                return (
                  <button
                    key={sym.id}
                    type="button"
                    onClick={() => toggleSymptom(sym.id)}
                    className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-sky-600 text-white border border-sky-400 shadow-md shadow-sky-600/30 scale-[1.02]'
                        : 'bg-slate-955 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    {isSelected ? (
                      <CheckSquare className="h-3.5 w-3.5 text-white shrink-0" />
                    ) : (
                      <Square className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    )}
                    <span>{sym.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sticky Search & Category Navigation Bar */}
          <div className="glass-panel bg-slate-900/95 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-3.5 sticky top-20 z-30 shadow-2xl backdrop-blur-xl">
            
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              {/* Search Field */}
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search 131 symptoms (e.g. fever, pain)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 transition-all font-semibold"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-400 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Selection Counter Badge */}
              <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
                <span className="px-3.5 py-1.5 rounded-2xl bg-sky-500/20 border border-sky-500/40 text-sky-300 font-extrabold text-xs shadow-sm">
                  {selectedSymptoms.length} Symptoms Active
                </span>
                {selectedSymptoms.length > 0 && (
                  <button
                    onClick={handleClearAll}
                    className="text-xs font-extrabold text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex items-center space-x-1.5 overflow-x-auto custom-scrollbar pb-1 pt-1">
              {categoryNames.map((cat) => {
                const isSelected = selectedCategoryTab === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategoryTab(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-600 text-white shadow-md'
                        : 'bg-slate-955 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-850'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Symptom Category Accordions */}
          <form onSubmit={handleSubmitPrediction} className="space-y-4">
            {Object.keys(filteredCategories).length === 0 ? (
              <div className="glass-panel bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center text-slate-400 text-sm font-semibold">
                No symptoms found matching "{searchQuery}". Try searching for another symptom.
              </div>
            ) : (
              Object.entries(filteredCategories).map(([category, symptoms]) => {
                const isOpen = searchQuery.trim().length > 0 ? true : openCategories[category];
                const selectedInCat = symptoms.filter((s) => selectedSymptoms.includes(s)).length;

                return (
                  <div
                    key={category}
                    className="glass-panel bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-lg transition-all"
                  >
                    {/* Accordion Header */}
                    <button
                      type="button"
                      onClick={() => toggleCategory(category)}
                      className="w-full px-5 py-4 flex items-center justify-between bg-slate-900 hover:bg-slate-800/80 transition-colors text-left cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-sm shadow-sky-400/50" />
                        <span className="font-extrabold text-white text-sm sm:text-base font-heading">
                          {category}
                        </span>
                        <span className="text-xs text-slate-400 font-bold">
                          ({symptoms.length} items)
                        </span>
                      </div>

                      <div className="flex items-center space-x-3">
                        {selectedInCat > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-black">
                            {selectedInCat} selected
                          </span>
                        )}
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {/* Accordion Items */}
                    {isOpen && (
                      <div className="p-4 sm:p-5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5 bg-slate-955/60">
                        {symptoms.map((symptomId) => {
                          const isChecked = selectedSymptoms.includes(symptomId);
                          const label = labelMap[symptomId] || symptomId;

                          return (
                            <label
                              key={symptomId}
                              onClick={() => toggleSymptom(symptomId)}
                              className={`flex items-center space-x-3 p-3 rounded-2xl border transition-all cursor-pointer select-none text-xs sm:text-sm font-semibold ${
                                isChecked
                                  ? 'bg-sky-500/20 border-sky-500/60 text-white shadow-md'
                                  : 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                              }`}
                            >
                              <div className="shrink-0">
                                {isChecked ? (
                                  <CheckSquare className="h-4 w-4 text-sky-400" />
                                ) : (
                                  <Square className="h-4 w-4 text-slate-600" />
                                )}
                              </div>
                              <span className="line-clamp-1">{label}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Selected Symptoms Active Chips */}
            {selectedSymptoms.length > 0 && (
              <div className="glass-panel bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3 shadow-xl">
                <div className="flex justify-between items-center text-xs font-black text-slate-200 uppercase tracking-wider">
                  <span>Selected Symptoms List ({selectedSymptoms.length})</span>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-slate-400 hover:text-red-400 text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedSymptoms.map((symId) => (
                    <span
                      key={symId}
                      className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-2xl bg-sky-600 text-white dark:bg-sky-950 dark:text-sky-100 border border-sky-400 dark:border-sky-500/60 text-xs font-black shadow-md select-none"
                    >
                      <span>{labelMap[symId] || symId}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSymptom(symId);
                        }}
                        className="text-sky-100 hover:text-red-300 dark:text-sky-300 dark:hover:text-red-400 transition-colors p-0.5 cursor-pointer"
                        title="Remove symptom"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Submit CTA */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || selectedSymptoms.length === 0}
                className={`w-full py-4 px-6 rounded-3xl font-black text-sm sm:text-base flex items-center justify-center space-x-3 shadow-2xl transition-all bg-gradient-to-r from-sky-600 via-indigo-600 to-emerald-600 text-white ${
                  selectedSymptoms.length > 0 && !submitting
                    ? 'hover:from-sky-500 hover:to-emerald-500 hover:scale-[1.01] cursor-pointer shadow-sky-600/30'
                    : 'opacity-50 cursor-not-allowed'
                }`}
              >
                {submitting ? (
                  <>
                    <RefreshCw className="h-5 w-5 animate-spin" />
                    <span>Processing Clinical Risk Assessment...</span>
                  </>
                ) : (
                  <>
                    <Activity className="h-5 w-5 text-emerald-300" />
                    <span>Run Comprehensive Risk Assessment ({selectedSymptoms.length} Selected)</span>
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: Output Results & Readiness Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">

          {/* Readiness Status Card (shown before submitting) */}
          {!predictionReport && (
            <div className="glass-panel bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
              <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
                <div className="p-2.5 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white font-heading">Diagnostic Readiness Status</h3>
                  <p className="text-xs text-slate-400 font-medium">Active Symptom Assessment Tracker</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-955 p-4 rounded-2xl border border-slate-850 flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-extrabold">Active Symptoms Selected:</span>
                  <span className={`px-3 py-1 rounded-xl text-xs font-black ${
                    selectedSymptoms.length > 0
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}>
                    {selectedSymptoms.length} Symptoms
                  </span>
                </div>

                <div className="bg-slate-955 p-4 rounded-2xl border border-slate-850 space-y-2">
                  <div className="flex justify-between text-xs text-slate-300 font-extrabold">
                    <span>Clinical Checklist Status:</span>
                    <span className={selectedSymptoms.length > 0 ? 'text-emerald-400 font-black' : 'text-amber-400 font-black'}>
                      {selectedSymptoms.length > 0 ? 'Ready for Assessment' : 'Awaiting Symptom Selection'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                      style={{ width: `${Math.min(selectedSymptoms.length * 20, 100)}%` }}
                    />
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-medium pt-1">
                Select your symptoms from the categories on the left, then click <strong>Run Comprehensive Risk Assessment</strong> to view your personalized clinical report.
              </p>
            </div>
          )}

          {/* REPORT RESULTS DISPLAY */}
          {predictionReport && (
            <div
              id="prediction-report-section"
              className="glass-panel bg-slate-900 border-2 border-emerald-500/50 rounded-3xl p-6 space-y-6 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Report Header */}
              <div className="border-b border-slate-800 pb-4 flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-emerald-400 text-xs font-black uppercase tracking-wider mb-1">
                    <Award className="h-4 w-4" />
                    <span>Symptom Diagnostic Report</span>
                  </div>
                  <h2 className="text-xl font-black text-white font-heading">
                    Predicted Condition Matches
                  </h2>
                  <p className="text-xs text-slate-400 font-semibold mt-1">
                    Based on {predictionReport.selectedCount} active symptom(s)
                  </p>
                </div>

                <button
                  onClick={handleDownloadPDF}
                  disabled={downloadingPdf}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black px-3.5 py-2 rounded-2xl flex items-center space-x-1.5 shadow-lg shadow-emerald-600/30 transition-all shrink-0 cursor-pointer"
                >
                  {downloadingPdf ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Download className="h-3.5 w-3.5" />
                  )}
                  <span>{downloadingPdf ? 'Exporting...' : 'PDF Report'}</span>
                </button>
              </div>

              {/* Ranked Matches */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider">
                  Top Diagnostic Matches
                </h3>

                {predictionReport.topMatches.map((match, idx) => {
                  const isPrimary = idx === 0;

                  return (
                    <div
                      key={idx}
                      className={`rounded-2xl p-4 border transition-all ${
                        isPrimary
                          ? 'bg-emerald-950/40 border-emerald-500/60 shadow-lg shadow-emerald-500/10'
                          : 'bg-slate-955 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                              isPrimary ? 'bg-emerald-500 text-slate-955' : 'bg-slate-800 text-slate-400'
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          <span
                            className={`font-black text-sm sm:text-base ${
                              isPrimary ? 'text-white font-heading' : 'text-slate-200'
                            }`}
                          >
                            {match.disease}
                          </span>
                        </div>

                        <span
                          className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                            isPrimary
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {match.confidence}% match
                        </span>
                      </div>

                      {/* Confidence Progress Bar */}
                      <div className="w-full bg-slate-955 rounded-full h-2.5 overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            isPrimary
                              ? 'bg-gradient-to-r from-sky-400 to-emerald-400'
                              : 'bg-slate-600'
                          }`}
                          style={{ width: `${Math.max(match.confidence, 5)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Precautions */}
              {predictionReport.topMatches[0] && (
                <div className="bg-slate-955 border border-slate-800 rounded-2xl p-4 space-y-3">
                  <h4 className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-400" />
                    <span>Recommended Precautions</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-300 font-medium">
                    {predictionReport.topMatches[0].precautions.map((prec, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <span className="text-sky-400 font-bold">•</span>
                        <span>{prec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <Link
                  to="/telemedicine"
                  className="w-full p-3.5 bg-sky-600 hover:bg-sky-500 text-white rounded-2xl text-xs font-extrabold flex items-center justify-between shadow-lg shadow-sky-600/30 transition-all group"
                >
                  <div className="flex items-center space-x-2.5">
                    <Stethoscope className="h-4 w-4" />
                    <span>Consult Doctor for {predictionReport.topMatches[0]?.disease || 'Condition'}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

            </div>
          )}
        </div>
      </div>

    </div>
  );
}
