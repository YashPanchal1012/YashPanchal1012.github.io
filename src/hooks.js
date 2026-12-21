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

// With a real pointer, cards play their video on hover and grow into a preview. Without one,
// such as on a phone, they play their video on their own while in view. Neither happens when
// motion is reduced.
export function useCardMotion() {
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reducedMotion = usePrefersReducedMotion();
  if (reducedMotion) return null;
  return finePointer ? 'hover' : 'autoplay';
}
