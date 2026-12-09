import { useEffect, useId, useRef, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';

// Text search that waits until the user pauses typing before telling the parent.
// (Debouncing = fewer API calls and fewer re-renders.)
export default function SearchBar({ label, placeholder, onSearch, delay = 350, initialValue = '', className = '' }) {
  const [text, setText] = useState(initialValue);
  const debounced = useDebounce(text, delay);
  const id = useId();
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch; // always call the latest callback without re-running the effect

  useEffect(() => {
    onSearchRef.current(debounced.trim());
  }, [debounced]);

  return (
    <div className={`field search-field ${className}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} autoComplete="off" />
    </div>
  );
}
