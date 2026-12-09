// Pulsing blood-drop loader. role="status" lets screen readers announce it.
export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <svg className="loader-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path className="drop-fill" d="M12 2C12 2 5 11.5 5 15.5C5 19.64 8.13 22 12 22C15.87 22 19 19.64 19 15.5C19 11.5 12 2 12 2Z" fill="#D90429" />
      </svg>
      <span>{label}</span>
    </div>
  );
}
