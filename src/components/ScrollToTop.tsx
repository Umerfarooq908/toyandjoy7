import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    const tryScroll = (): boolean => {
      try {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView();
          return true;
        }
      } catch {
        // Invalid hash selector — nothing to scroll to.
      }
      return false;
    };

    if (tryScroll()) return;

    // The target section may render after data loads — retry briefly.
    const timers = [100, 200, 300, 450, 600].map((delay) =>
      setTimeout(tryScroll, delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [pathname, hash]);

  return null;
}
