import { useId } from 'react';

// Sanguine's logo mark. useId keeps the gradient id unique if the mark appears twice.
export default function BloodDropMark({ size = 26 }) {
  const gradId = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M12 2C12 2 5 11.5 5 15.5C5 19.64 8.13 22 12 22C15.87 22 19 19.64 19 15.5C19 11.5 12 2 12 2Z" fill={`url(#${gradId})`} />
      <defs>
        <linearGradient id={gradId} x1="5" y1="2" x2="19" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#D90429" />
          <stop offset="1" stopColor="#8B0015" />
        </linearGradient>
      </defs>
    </svg>
  );
}
