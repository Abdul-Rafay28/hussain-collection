import { useEffect, useRef, useState } from 'react';
import '../styles/datePicker.css';

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const padNumber = (value) => String(value).padStart(2, '0');

const parseDateValue = (value) => {
  if (!value) return null;

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  if (
    Number.isNaN(date.getTime())
    || date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

const formatDisplayDate = (value) => {
  const date = parseDateValue(value);
  if (!date) return 'mm/dd/yyyy';

  return `${padNumber(date.getMonth() + 1)}/${padNumber(date.getDate())}/${date.getFullYear()}`;
};

const formatInputDate = (year, month, day) => (
  `${year}-${padNumber(month + 1)}-${padNumber(day)}`
);

function ThemedDatePicker({ name, value, onChange }) {
  const selectedDate = parseDateValue(value);
  const initialDate = selectedDate || new Date();
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1),
  );
  const pickerRef = useRef(null);

  useEffect(() => {
    if (!selectedDate) return;

    setVisibleMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1));
  }, [value]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!pickerRef.current?.contains(event.target)) {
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

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstWeekDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const calendarCells = Array.from({ length: 42 }, (_, index) => {
    const day = index - firstWeekDay + 1;
    return day > 0 && day <= daysInMonth ? day : null;
  });
  const today = new Date();

  const changeMonth = (offset) => {
    setVisibleMonth(new Date(year, month + offset, 1));
  };

  const selectDate = (day) => {
    onChange({ target: { name, value: formatInputDate(year, month, day) } });
    setIsOpen(false);
  };

  const clearDate = () => {
    onChange({ target: { name, value: '' } });
    setIsOpen(false);
  };

  return (
    <div className={`themed-date-picker${isOpen ? ' themed-date-picker--open' : ''}`} ref={pickerRef}>
      <button
        className="themed-date-picker__control"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        onKeyDown={(event) => {
          if ((event.key === 'Backspace' || event.key === 'Delete') && value) {
            event.preventDefault();
            clearDate();
          }
        }}
      >
        <span className={value ? '' : 'themed-date-picker__placeholder'}>
          {formatDisplayDate(value)}
        </span>
        <span className="themed-date-picker__icon" aria-hidden="true" />
      </button>

      {isOpen && (
        <section className="themed-date-picker__popup" role="dialog" aria-label="Choose delivery date">
          <header className="themed-date-picker__header">
            <button type="button" onClick={() => changeMonth(-1)} aria-label="Previous month">&#8249;</button>
            <strong>
              {visibleMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </strong>
            <button type="button" onClick={() => changeMonth(1)} aria-label="Next month">&#8250;</button>
          </header>

          <div className="themed-date-picker__weekdays" aria-hidden="true">
            {weekDays.map((day) => <span key={day}>{day}</span>)}
          </div>

          <div className="themed-date-picker__days">
            {calendarCells.map((day, index) => {
              if (!day) return <span className="themed-date-picker__empty" key={`empty-${index}`} />;

              const isSelected = selectedDate
                && selectedDate.getFullYear() === year
                && selectedDate.getMonth() === month
                && selectedDate.getDate() === day;
              const isToday = today.getFullYear() === year
                && today.getMonth() === month
                && today.getDate() === day;

              return (
                <button
                  className={`${isSelected ? 'is-selected ' : ''}${isToday ? 'is-today' : ''}`.trim()}
                  type="button"
                  key={day}
                  aria-pressed={Boolean(isSelected)}
                  onClick={() => selectDate(day)}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {value && (
            <footer className="themed-date-picker__footer">
              <button type="button" onClick={clearDate}>Clear date</button>
            </footer>
          )}
        </section>
      )}
    </div>
  );
}

export default ThemedDatePicker;
