import { useId } from 'react';

export default function CheckboxField({ label, name, checked, onChange, onBlur, error }) {
  const id = useId();
  return (
    <div className={`checkbox-field ${error ? 'error' : ''}`}>
      <div className="checkbox-row">
        <input type="checkbox" id={id} name={name} checked={checked} onChange={onChange} onBlur={onBlur} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-msg` : undefined} />
        <label htmlFor={id} style={{ margin: 0 }}>{label}</label>
      </div>
      {error && <div className="error-msg-inline" id={`${id}-msg`} role="alert">{error}</div>}
    </div>
  );
}
