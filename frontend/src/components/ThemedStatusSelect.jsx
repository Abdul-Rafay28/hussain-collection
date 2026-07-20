import { useEffect, useRef, useState } from 'react';

const statusOptions = [
  'PENDING',
  'IN_PROGRESS',
  'READY',
  'DELIVERED',
  'CANCELLED',
];

function ThemedStatusSelect({ name = 'status', value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!selectRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);

    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  const selectStatus = (status) => {
    onChange({ target: { name, value: status } });
    setIsOpen(false);
  };

  const handleControlKeyDown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    event.preventDefault();

    if (!isOpen) {
      setIsOpen(true);
      return;
    }

    const currentIndex = statusOptions.indexOf(value);
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = (currentIndex + direction + statusOptions.length) % statusOptions.length;
    selectStatus(statusOptions[nextIndex]);
  };

  return (
    <div
      className={`themed-status-select${isOpen ? ' themed-status-select--open' : ''}`}
      ref={selectRef}
    >
      <button
        className="themed-status-select__control"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={handleControlKeyDown}
      >
        <span>{value || 'Select status'}</span>
        <span className="themed-status-select__chevron" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="themed-status-select__menu" role="listbox" aria-label="Order status">
          {statusOptions.map((status) => (
            <button
              className={`themed-status-select__option${status === value ? ' is-selected' : ''}`}
              type="button"
              role="option"
              aria-selected={status === value}
              key={status}
              onClick={() => selectStatus(status)}
            >
              <span>{status}</span>
              {status === value && <span className="themed-status-select__check" aria-hidden="true">&#10003;</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ThemedStatusSelect;
