import React, { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

export default function CustomSelect({
  label,
  value,
  options,
  icons = {},
  onChange,
  accent = 'primary',
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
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

  const activeRing =
    accent === 'secondary'
      ? 'border-light-secondary ring-1 ring-light-secondary'
      : 'border-light-primary ring-1 ring-light-primary';

  const selectedOptionClass =
    accent === 'secondary'
      ? 'bg-light-secondary-container text-light-on-secondary-container font-semibold'
      : 'bg-light-surface-container text-light-primary font-semibold';

  return (
    <div ref={containerRef} className="relative flex flex-col gap-gutter-xs">
      {label && <span className="font-label text-label-lg text-light-on-surface">{label}</span>}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`w-full px-gutter-md py-gutter-md rounded-md bg-light-surface border flex items-center justify-between gap-gutter-sm text-left text-body-md text-light-on-surface transition-colors duration-state-change outline-none ${
          open
            ? activeRing
            : 'border-light-outline-variant hover:border-light-outline'
        }`}
      >
        <span className="flex items-center gap-gutter-sm min-w-0">
          {icons[value] && (
            <Icon
              name={icons[value]}
              size={18}
              className={
                accent === 'secondary'
                  ? 'text-light-secondary shrink-0'
                  : 'text-light-primary shrink-0'
              }
            />
          )}
          <span className="truncate">{value}</span>
        </span>
        <Icon
          name={open ? 'expand_less' : 'expand_more'}
          size={20}
          className="text-light-on-surface-variant shrink-0"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full mt-gutter-xs z-50 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg p-gutter-xs flex flex-col gap-0.5 max-h-56 overflow-y-auto"
        >
          {options.map((opt) => {
            const isSelected = opt === value;
            return (
              <li key={opt} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={`w-full px-gutter-md py-gutter-sm rounded-sm flex items-center justify-between gap-gutter-sm text-left text-body-md transition-colors duration-state-change ${
                    isSelected
                      ? selectedOptionClass
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm min-w-0">
                    {icons[opt] && <Icon name={icons[opt]} size={18} className="shrink-0" />}
                    <span className="truncate">{opt}</span>
                  </span>
                  {isSelected && <Icon name="check" size={16} className="shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
