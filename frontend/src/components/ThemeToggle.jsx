import { LuMoon, LuSun } from 'react-icons/lu';
import { useTheme } from '../context/ThemeContext.jsx';

function ThemeToggle({ className = '', compact = false }) {
  const { isLight, toggleTheme } = useTheme();
  const nextTheme = isLight ? 'dark' : 'light';

  return (
    <button
      className={`theme-toggle${compact ? ' theme-toggle--compact' : ''}${className ? ` ${className}` : ''}`}
      type='button'
      onClick={toggleTheme}
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={isLight}
      title={`Switch to ${nextTheme} theme`}
    >
      <span className='theme-toggle__track' aria-hidden='true'>
        <LuSun className='theme-toggle__icon theme-toggle__icon--sun' />
        <LuMoon className='theme-toggle__icon theme-toggle__icon--moon' />
        <span className='theme-toggle__thumb' />
      </span>
      {!compact && (
        <span className='theme-toggle__label'>{isLight ? 'Light' : 'Dark'}</span>
      )}
    </button>
  );
}

export default ThemeToggle;
