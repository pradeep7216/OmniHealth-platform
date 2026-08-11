import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown, Check } from 'lucide-react';

export interface LanguageItem {
  code: string;
  label: string;
  native: string;
  badge: string;
}

export const LANGUAGES: LanguageItem[] = [
  { code: 'en', label: 'English', native: 'English', badge: 'EN' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', badge: 'TA' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', badge: 'TE' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', badge: 'KN' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', badge: 'ML' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी', badge: 'HI' },
];

export interface LanguageSelectorProps {
  compact?: boolean;
  showFullNative?: boolean;
}

export default function LanguageSelector({ compact = false, showFullNative = false }: LanguageSelectorProps) {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedLang, setSelectedLang] = useState<string>(() => (i18n.language || localStorage.getItem('i18nextLng') || 'en').toLowerCase().slice(0, 2));
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentLangCode = (selectedLang || i18n.language || 'en').toLowerCase().slice(0, 2);
  const currentLang = LANGUAGES.find((l) => l.code === currentLangCode) || LANGUAGES[0];

  const handleSelect = async (code: string) => {
    setSelectedLang(code);
    try {
      if (i18n && typeof i18n.changeLanguage === 'function') {
        await i18n.changeLanguage(code);
      }
    } catch (e) {
      console.error('i18n language change error:', e);
    }
    localStorage.setItem('i18nextLng', code);
    window.dispatchEvent(new CustomEvent('language_changed', { detail: code }));
    setIsOpen(false);
  };

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="relative inline-block text-left z-50" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center space-x-1.5 rounded-xl border font-bold transition-all duration-200 cursor-pointer shadow-sm ${
          compact
            ? 'px-2 py-1 text-[11px] bg-slate-900 border-slate-700 text-slate-200 hover:text-white'
            : 'px-2.5 py-1.5 text-xs bg-slate-900 border-slate-700 text-slate-200 hover:text-white'
        } ${isOpen ? 'ring-2 ring-sky-500/40 border-sky-500 bg-slate-800' : ''}`}
        aria-expanded={isOpen}
        aria-label="Select Language"
      >
        <Globe className={`text-sky-400 shrink-0 ${compact ? 'h-3 w-3' : 'h-3.5 w-3.5'}`} />
        <span className="uppercase tracking-wide font-extrabold text-white">{currentLang.badge}</span>
        {showFullNative && <span className="hidden md:inline text-slate-300 text-xs font-normal">({currentLang.native})</span>}
        <ChevronDown
          className={`text-slate-400 shrink-0 transition-transform duration-200 ${
            compact ? 'h-3 w-3' : 'h-3.5 w-3.5'
          } ${isOpen ? 'rotate-180 text-sky-400' : ''}`}
        />
      </button>

      {/* Floating Dropdown Panel */}
      {isOpen && (
        <div
          className={`absolute right-0 mt-2 z-[9999] rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 transition-all ${
            compact ? 'w-44' : 'w-48 sm:w-52'
          }`}
        >
          {/* Header */}
          <div className="px-2.5 py-1.5 mb-1 border-b border-slate-800 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
              Select Language
            </span>
            <Globe className="h-3 w-3 text-sky-400/70" />
          </div>

          {/* Options List */}
          <div className="space-y-0.5 max-h-60 overflow-y-auto">
            {LANGUAGES.map((lang) => {
              const isSelected = lang.code === currentLangCode;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-medium transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-sky-600/30 text-sky-300 font-bold border border-sky-500/50 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2 min-w-0">
                    <span className="font-semibold truncate text-white">{lang.native}</span>
                  </div>
                  <div className="flex items-center space-x-1.5 shrink-0 ml-2">
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                        isSelected
                          ? 'bg-sky-600 text-white border border-sky-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {lang.badge}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-sky-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
