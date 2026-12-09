import { useId } from 'react';

/**
 * Label + control + error message, wired together for accessibility:
 * aria-invalid marks the problem, aria-describedby links the message to the input.
 * `as` picks the control: 'input' (default), 'select' or 'textarea'.
 */
export default function FormField({ label, name, as: Control = 'input', error, hint, children, className = '', ...controlProps }) {
  const reactId = useId();
  const id = controlProps.id || `${name}-${reactId}`;
  const messageId = `${id}-msg`;
  return (
    <div className={`field ${error ? 'error' : ''} ${className}`}>
      <label htmlFor={id}>
        {label} {hint && <span className="hint">{hint}</span>}
      </label>
      <Control
        id={id}
        name={name}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? messageId : undefined}
        {...controlProps}
      >
        {children}
      </Control>
      <div className="error-msg" id={messageId} role={error ? 'alert' : undefined}>
        {error}
      </div>
    </div>
  );
}
