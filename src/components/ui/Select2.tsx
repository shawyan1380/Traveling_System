import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export interface Select2Option {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface Select2Props {
  value: string;
  onChange: (value: string) => void;
  options: Select2Option[];
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  size?: 'sm' | 'md';
  className?: string;
  buttonClassName?: string;
  noResultsText?: string;
}

export const Select2: React.FC<Select2Props> = ({
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  searchable = true,
  disabled = false,
  id,
  ariaLabel,
  icon,
  size = 'md',
  className = '',
  buttonClassName = '',
  noResultsText,
}) => {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const idx = filteredOptions.findIndex((o) => o.value === value);
    setHighlightedIndex(idx >= 0 ? idx : 0);
    if (searchable) {
      window.setTimeout(() => searchRef.current?.focus(), 10);
    }
  }, [open, searchable]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (opt: Select2Option) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!disabled) setOpen(true);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredOptions[highlightedIndex];
      if (target) handleSelect(target);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  };

  const sizeClasses =
    size === 'sm' ? 'py-2 ps-3 pe-2.5 text-xs rounded-lg' : 'py-3 ps-3.5 pe-3 text-sm rounded-lg';

  const resolvedSearchPlaceholder =
    searchPlaceholder || (lang === 'fa' ? 'جستجو...' : 'Search...');
  const resolvedEmptyText =
    noResultsText || (lang === 'fa' ? 'موردی یافت نشد' : 'No results found');

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full flex items-center justify-between gap-2 bg-[#f6f8f7] border text-start transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${sizeClasses} ${
          open
            ? 'border-[#7ea696] bg-white ring-2 ring-[#7ea696]/20'
            : 'border-[#dfe4e1] hover:border-[#b7c4be]'
        } ${buttonClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {icon && <span className="text-[#667372] shrink-0 flex items-center">{icon}</span>}
          <span
            className={`truncate font-medium ${
              selectedOption ? 'text-[#243030]' : 'text-[#7c8887]'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder || (lang === 'fa' ? 'انتخاب کنید' : 'Select...')}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#667372] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#4c7364]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className="absolute z-50 mt-1.5 w-full min-w-[180px] bg-white border border-[#dfe4e1] rounded-lg shadow-xl shadow-[#243030]/12 overflow-hidden animate-scale-in"
        >
          {searchable && (
            <div className="p-2 border-b border-[#eaeef0] bg-[#fcfcfb]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#7c8887] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHighlightedIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={resolvedSearchPlaceholder}
                  className="w-full ps-8 pe-7 py-1.5 rounded-md bg-white border border-[#dfe4e1] text-xs text-[#243030] placeholder:text-[#859190] focus:outline-none focus:border-[#7ea696]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      searchRef.current?.focus();
                    }}
                    aria-label={lang === 'fa' ? 'پاک کردن جستجو' : 'Clear search'}
                    className="absolute end-1.5 top-1/2 -translate-y-1/2 p-0.5 text-[#859190] hover:text-[#243030] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          <ul
            ref={listRef}
            role="listbox"
            className="max-h-56 overflow-y-auto py-1"
          >
            {filteredOptions.length === 0 ? (
              <li className="px-3 py-3 text-center text-xs text-[#7c8887]">
                {resolvedEmptyText}
              </li>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleSelect(opt)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 text-xs sm:text-sm cursor-pointer transition-colors ${
                      opt.disabled
                        ? 'opacity-45 cursor-not-allowed'
                        : isSelected
                        ? 'bg-[#e7efeb] text-[#243030] font-semibold'
                        : isHighlighted
                        ? 'bg-[#f3f6f4] text-[#243030]'
                        : 'text-[#495756]'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#4c7364] shrink-0" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
