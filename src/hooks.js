import { useEffect, useState } from 'react';

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const list = window.matchMedia(query);
    const onChange = () => setMatches(list.matches);
    onChange();
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

// Hover previews only make sense with a real pointer, and never when motion is reduced.
export function useHoverPreview() {
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  return finePointer && !usePrefersReducedMotion();
}
