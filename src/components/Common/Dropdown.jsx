import { useState, useRef, useEffect, cloneElement } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/helpers';
import { ChevronDown, Check } from 'lucide-react';

export function Dropdown({ trigger, options, value, onSelect, placeholder = 'Select...', className = '', disabled = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);

  // Controlled when `value` is passed (even ''), uncontrolled otherwise.
  const selectedValue = value !== undefined ? value : internalValue;

  // The panel is rendered into document.body via a portal (so it isn't
  // clipped by scrollable/overflow-hidden ancestors like the Card it lives
  // in), which means it needs its own `position: fixed` coordinates computed
  // from the trigger's bounding rect - `fixed` alone with no top/left doesn't
  // anchor it under the trigger, it just falls back to document flow.
  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPosition({ top: rect.bottom + 4, left: rect.left, width: rect.width });
  };

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(e.target) &&
        !e.target.closest('[role="listbox"]')
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const currentIndex = options.findIndex(o => o.value === selectedValue);
      setActiveIndex(currentIndex >= 0 ? currentIndex : 0);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isOpen && activeIndex >= 0) {
      optionRefs.current[activeIndex]?.focus();
    }
  }, [isOpen, activeIndex]);

  const handleSelect = (option) => {
    if (value === undefined) setInternalValue(option.value);
    onSelect?.(option);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e) => {
    // Enter/Space are left alone here: native <button> semantics already
    // synthesize a click for those, which the onClick toggle below handles.
    // Only ArrowDown needs an explicit handler, since it doesn't.
    if (!disabled && e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
    }
  };

  const handleOptionKeyDown = (e, index) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(Math.min(index + 1, options.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(Math.max(index - 1, 0));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelect(options[index]);
    } else if (e.key === 'Tab') {
      setIsOpen(false);
    }
  };

  const selectedOption = options.find(o => o.value === selectedValue);

  return (
    <div ref={dropdownRef} className={cn('relative inline-block', className)}>
      {trigger ? (
        cloneElement(trigger, {
          ref: triggerRef,
          onClick: (e) => {
            trigger.props.onClick?.(e);
            if (!disabled) setIsOpen((prev) => !prev);
          },
          onKeyDown: (e) => {
            trigger.props.onKeyDown?.(e);
            handleTriggerKeyDown(e);
          },
          'aria-haspopup': 'listbox',
          'aria-expanded': isOpen,
        })
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={handleTriggerKeyDown}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={cn(
            'w-full px-4 py-2.5 text-left rounded-lg border bg-white dark:bg-dark-800',
            'text-dark-900 dark:text-dark-100 placeholder-dark-400',
            'border-dark-300 dark:border-dark-600',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'transition-all duration-200',
            isOpen && 'border-primary-500 ring-2 ring-primary-500/20'
          )}
        >
          <div className="flex items-center justify-between">
            <span>{selectedOption?.label || placeholder}</span>
            <ChevronDown className={cn('h-4 w-4 text-dark-400 transition-transform', isOpen && 'rotate-180')} />
          </div>
        </button>
      )}

      {isOpen && createPortal(
        <div
          role="listbox"
          style={{ position: 'fixed', top: position.top, left: position.left, minWidth: position.width }}
          className="z-50 rounded-lg bg-white dark:bg-dark-800 border border-dark-200 dark:border-dark-700 shadow-lg overflow-hidden animate-slide-down"
        >
          <div className="max-h-60 overflow-y-auto py-1">
            {options.map((option, index) => (
              <button
                key={option.value}
                ref={(el) => (optionRefs.current[index] = el)}
                role="option"
                aria-selected={selectedOption?.value === option.value}
                tabIndex={-1}
                onClick={() => handleSelect(option)}
                onKeyDown={(e) => handleOptionKeyDown(e, index)}
                className={cn(
                  'w-full px-4 py-2.5 text-left text-sm transition-colors',
                  'flex items-center gap-2',
                  'focus:outline-none focus:bg-primary-50 dark:focus:bg-primary-900/30',
                  selectedOption?.value === option.value
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'text-dark-700 dark:text-dark-300 hover:bg-dark-100 dark:hover:bg-dark-700'
                )}
              >
                {selectedOption?.value === option.value && (
                  <Check className="h-4 w-4 text-primary-600 dark:text-primary-400 flex-shrink-0" />
                )}
                <span className={cn('flex-1', selectedOption?.value !== option.value && 'text-dark-700 dark:text-dark-300')}>
                  {option.label}
                </span>
                {option.icon && <span>{option.icon}</span>}
              </button>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default Dropdown;
