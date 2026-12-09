import { useId } from 'react';

// Accessible radio group drawn as pills (blood group picker, urgency picker).
// Real <input type="radio"> elements keep arrow-key navigation and screen-reader support.
export default function RadioPills({ legend, name, options, value, onChange, variant = 'bg' }) {
  const prefix = useId();
  return (
    <fieldset className="field radio-fieldset">
      <legend>{legend}</legend>
      <div className={variant === 'bg' ? 'bg-picker' : 'urgency-picker'}>
        {options.map((option) => {
          const id = `${prefix}-${option}`;
          return (
            <span key={option} className="pill-wrap">
              <input type="radio" id={id} name={name} value={option} checked={value === option} onChange={onChange} />
              <label htmlFor={id}>{option}</label>
            </span>
          );
        })}
      </div>
    </fieldset>
  );
}
