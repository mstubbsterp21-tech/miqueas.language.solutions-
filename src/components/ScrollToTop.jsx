import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return undefined;
    }

    let id;
    try { id = decodeURIComponent(hash.slice(1)); }
    catch { id = hash.slice(1); }

    const scrollToTarget = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      if (id === 'service-finder' && target.tagName === 'DETAILS') target.open = true;
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
      return true;
    };

    let observer;
    let timer;
    const frame = window.requestAnimationFrame(() => {
      if (scrollToTarget()) return;
      observer = new MutationObserver(() => {
        if (scrollToTarget()) {
          observer.disconnect();
          window.clearTimeout(timer);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      timer = window.setTimeout(() => {
        observer.disconnect();
        if (!scrollToTarget()) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      }, 2500);
    });

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [pathname, hash]);

  return null;
}
