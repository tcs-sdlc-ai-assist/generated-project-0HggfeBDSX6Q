import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { validateICDCode, getConditionName } from './EligibilityRuleEngine';

const ICD_SUGGESTIONS = [
  { code: 'E11.9', label: 'Type 2 diabetes mellitus' },
  { code: 'E11.65', label: 'Type 2 diabetes with hyperglycemia' },
  { code: 'I10', label: 'Essential hypertension' },
  { code: 'I25.10', label: 'Coronary artery disease' },
  { code: 'J44.9', label: 'COPD' },
  { code: 'N18.3', label: 'CKD stage 3' },
  { code: 'E78.5', label: 'Hyperlipidemia' },
  { code: 'F32.9', label: 'Major depressive disorder' },
  { code: 'G40.909', label: 'Epilepsy' },
  { code: 'I50.9', label: 'Heart failure' },
];

/**
 * ICDCodeInput — specialized ICD-10 code input with autocomplete,
 * chip display, and format validation.
 *
 * @param {{ value: string[], onChange: (codes: string[]) => void, id?: string }} props
 */
export function ICDCodeInput({ value, onChange, id }) {
  const [inputValue, setInputValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [validationState, setValidationState] = useState(null);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const listboxId = id ? id + '-listbox' : 'icd-listbox';

  const codes = Array.isArray(value) ? value : [];

  const filteredSuggestions = useMemo(function () {
    if (!inputValue.trim()) return ICD_SUGGESTIONS;
    const q = inputValue.trim().toUpperCase();
    return ICD_SUGGESTIONS.filter(function (s) {
      return s.code.toUpperCase().includes(q) || s.label.toUpperCase().includes(q);
    });
  }, [inputValue]);

  const addCode = useCallback(
    function (code) {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return;
      if (!validateICDCode(normalized)) return;
      if (codes.includes(normalized)) {
        setInputValue('');
        setShowDropdown(false);
        setHighlightIndex(-1);
        setValidationState(null);
        return;
      }
      const next = codes.concat([normalized]);
      onChange(next);
      setInputValue('');
      setShowDropdown(false);
      setHighlightIndex(-1);
      setValidationState(null);
    },
    [codes, onChange]
  );

  const removeCode = useCallback(
    function (index) {
      const next = codes.filter(function (_, i) {
        return i !== index;
      });
      onChange(next);
    },
    [codes, onChange]
  );

  const handleInputChange = useCallback(function (e) {
    const val = e.target.value;
    setInputValue(val);
    setShowDropdown(true);
    setHighlightIndex(-1);

    if (val.trim()) {
      setValidationState(validateICDCode(val.trim()) ? 'valid' : 'invalid');
    } else {
      setValidationState(null);
    }
  }, []);

  const handleKeyDown = useCallback(
    function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (showDropdown && highlightIndex >= 0 && highlightIndex < filteredSuggestions.length) {
          addCode(filteredSuggestions[highlightIndex].code);
        } else if (inputValue.trim()) {
          addCode(inputValue.trim());
        }
        return;
      }

      if (e.key === 'Backspace' && inputValue === '' && codes.length > 0) {
        removeCode(codes.length - 1);
        return;
      }

      if (e.key === 'Escape') {
        setShowDropdown(false);
        setHighlightIndex(-1);
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setShowDropdown(true);
        setHighlightIndex(function (prev) {
          if (prev >= filteredSuggestions.length - 1) return 0;
          return prev + 1;
        });
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setShowDropdown(true);
        setHighlightIndex(function (prev) {
          if (prev <= 0) return filteredSuggestions.length - 1;
          return prev - 1;
        });
        return;
      }
    },
    [
      showDropdown,
      highlightIndex,
      filteredSuggestions,
      inputValue,
      codes,
      addCode,
      removeCode,
    ]
  );

  const handleFocus = useCallback(function () {
    setShowDropdown(true);
  }, []);

  useEffect(
    function () {
      function handleClickOutside(e) {
        if (
          inputRef.current &&
          !inputRef.current.contains(e.target) &&
          dropdownRef.current &&
          !dropdownRef.current.contains(e.target)
        ) {
          setShowDropdown(false);
          setHighlightIndex(-1);
        }
      }
      document.addEventListener('mousedown', handleClickOutside);
      return function () {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    },
    []
  );

  const borderClass =
    validationState === 'valid'
      ? 'ring-2 ring-success'
      : validationState === 'invalid'
        ? 'ring-2 ring-danger'
        : 'ring-1 ring-border focus-within:ring-2 focus-within:ring-focus';

  return (
    <div className="relative">
      <div
        className={
          'w-full rounded-btn bg-white px-4 py-2.5 shadow-sm transition-colors flex flex-wrap items-center gap-2 min-h-[44px] cursor-text ' +
          borderClass
        }
        onClick={function () {
          if (inputRef.current) inputRef.current.focus();
        }}
        role="combobox"
        aria-expanded={showDropdown}
        aria-haspopup="listbox"
        aria-owns={listboxId}
      >
        {codes.map(function (code, index) {
          const conditionName = getConditionName(code);
          return (
            <span
              key={code}
              className="inline-flex items-center gap-1 rounded-btn bg-accent-fg text-accent px-2.5 py-1 text-sm font-medium ring-1 ring-accent/20"
            >
              <span className="font-mono text-xs">{code}</span>
              <span className="text-text-muted text-xs hidden sm:inline">
                {conditionName}
              </span>
              <button
                type="button"
                className="inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-accent/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus transition-colors"
                aria-label={'Remove ' + code}
                onClick={function (e) {
                  e.stopPropagation();
                  removeCode(index);
                }}
              >
                <svg
                  className="w-3 h-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          );
        })}
        <input
          ref={inputRef}
          type="text"
          className="flex-1 min-w-[120px] bg-transparent outline-none text-base leading-relaxed text-text placeholder:text-text-muted"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          placeholder={codes.length === 0 ? 'Enter ICD-10 code (e.g., E11.9)' : 'Add another code...'}
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-activedescendant={
            highlightIndex >= 0 ? listboxId + '-option-' + highlightIndex : undefined
          }
        />
      </div>

      {validationState === 'invalid' && inputValue.trim() && (
        <p className="mt-1 text-sm text-danger flex items-center gap-1" role="alert">
          <svg
            className="w-4 h-4 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01M12 3l9.66 16.5H2.34L12 3z"
            />
          </svg>
          Invalid ICD-10 format (e.g., E11.9, I10, J44.9)
        </p>
      )}

      {showDropdown && filteredSuggestions.length > 0 && (
        <ul
          ref={dropdownRef}
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-1 w-full rounded-card bg-white ring-1 ring-border shadow-lg max-h-56 overflow-auto py-1"
        >
          {filteredSuggestions.map(function (suggestion, index) {
            const isHighlighted = index === highlightIndex;
            const isAlreadyAdded = codes.includes(suggestion.code);
            return (
              <li
                key={suggestion.code}
                id={listboxId + '-option-' + index}
                role="option"
                aria-selected={isHighlighted}
                className={
                  'px-4 py-2.5 flex items-center justify-between cursor-pointer transition-colors text-sm ' +
                  (isHighlighted
                    ? 'bg-accent-fg text-accent'
                    : 'text-text hover:bg-surface')
                }
                onClick={function () {
                  if (!isAlreadyAdded) addCode(suggestion.code);
                }}
                onMouseEnter={function () {
                  setHighlightIndex(index);
                }}
              >
                <span className="flex items-center gap-3">
                  <span className="font-mono text-xs font-medium tabular-nums">
                    {suggestion.code}
                  </span>
                  <span className="text-text-muted">{suggestion.label}</span>
                </span>
                {isAlreadyAdded && (
                  <span className="text-xs text-success font-medium">Added</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
