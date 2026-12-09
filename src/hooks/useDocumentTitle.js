import { useEffect } from 'react';

// Sets the browser tab title for each page (good for accessibility and history).
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — Sanguine` : 'Sanguine — Connecting Every Drop to Every Life';
  }, [title]);
}
