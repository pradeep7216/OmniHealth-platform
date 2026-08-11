import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface CustomSelectProps {
  options?: (string | SelectOption)[];
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
  dropdownClassName?: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export default function CustomSelect({
  options = [],
  value,
  onChange,
  placeholder = 'Select option...',
  className = '',
  dropdownClassName = '',
  size = 'md',
  disabled = false
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Normalize options into { value, label }
  const normalizedOptions: SelectOption[] = options.map((opt) => {
    if (typeof opt === 'object' && opt !== null) {
      return { value: String(opt.value), label: String(opt.label || opt.value) };
    }
    return { value: String(opt), label: String(opt) };
  });

  const selectedOpt = normalizedOptions.find((o) => o.value === value) || {
    value: value || '',
    label: value || placeholder
  };

  const handleSelect = (val: string) => {
    if (disabled) return;
    onChange(val);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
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

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-1.5 text-xs rounded-xl'
      : 'px-3.5 py-2 text-xs rounded-xl';

  return (
    <div className={`relative inline-block w-full text-left z-30 ${className}`} ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between font-semibold transition-all duration-200 cursor-pointer outline-none bg-slate-900 text-slate-100 border border-slate-700 hover:border-sky-500 focus:ring-2 focus:ring-sky-500/30 ${sizeClasses} ${
          isOpen ? 'ring-2 ring-sky-500/40 border-sky-500 bg-slate-800 shadow-lg' : 'shadow-sm'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        aria-expanded={isOpen}
      >
        <span className="truncate pr-2 text-white">{selectedOpt.label}</span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-sky-400' : ''
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 mt-1.5 z-[9999] rounded-2xl bg-slate-900 text-slate-100 border border-slate-700 shadow-2xl p-1.5 max-h-60 overflow-y-auto ${dropdownClassName}`}
        >
          {normalizedOptions.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-sky-600/30 text-sky-300 font-bold border border-sky-500/40 shadow-sm'
                    : 'text-slate-200 hover:bg-slate-800 hover:text-white border border-transparent'
                }`}
              >
                <span className="truncate text-white">{opt.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-sky-400 shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
