import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, useLocation } from 'react-router-dom';
import AccessibilityTools from './components/AccessibilityTools';
import ScrollToTop from './components/ScrollToTop';
import './index.css';

import { preloadable, isPortalPath } from './lib/preloadRoute';
import { preloadPublicRoute } from './publicPages';
import PortalEntryFrame, { QuietSkeleton } from './components/PortalEntryFrame';

const App = preloadable(() => import('./App'));
const PortalAppRouterHub = preloadable(() => import('./PortalAppRouterHub'));
const PortalDesignReview = preloadable(() => import('./design/PortalDesignReview'));
const isDesignReview = path => (import.meta.env.DEV || import.meta.env.VITE_MLS_DESIGN_REVIEW === 'true') && /^\/design-review\/?$/.test(path);

function RoutePlaceholder() {
  const { pathname } = useLocation();
  return isPortalPath(pathname)
    ? <PortalEntryFrame />
    : <div className="min-h-[100dvh] bg-[#f7f3ef]"><header className="border-b border-[#d1c6bc] bg-white px-6 py-3"><a href="/" aria-label="Miqueas Language Solutions home"><img src="/logo.png" alt="Miqueas Language Solutions" width="100" /></a></header><div className="mx-auto max-w-6xl px-6 py-16"><QuietSkeleton label="Preparing page" rows={4} /></div></div>;
}

class AppRenderBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('MLS app render failed', error);
  }

  render() {
    if (this.state.hasError) {
      const portal = isPortalPath(window.location.pathname);
      return (
        <main className="flex min-h-[100dvh] items-center justify-center bg-[#f7f3ef] p-5">
          <section className="w-full max-w-xl rounded-3xl border border-[#d1c6bc] bg-white p-8 text-center shadow-xl" role="alert">
            <p className="text-xs font-black uppercase tracking-[.16em] text-[#dd7d00]">{portal ? "MLS secure portal" : "Miqueas Language Solutions"}</p>
            <h1 className="mt-3 text-2xl font-black text-[#464747]">{portal ? "We couldn’t open this workspace" : "We couldn’t open this page"}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              {portal ? "Reload the page to reconnect to MLS Portal." : "Reload the page or return to the homepage."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-11 rounded-full bg-[#721100] px-6 py-3 text-sm font-black text-white"
              >
                {portal ? "Reload workspace" : "Reload page"}
              </button>
              <a href={portal ? "/login" : "/"} className="inline-flex min-h-11 items-center rounded-full border border-[#d1c6bc] px-6 py-3 text-sm font-bold text-[#464747]">
                {portal ? "Return to login" : "Return to home"}
              </a>
            </div>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}

function RootRouter() {
  const { pathname } = useLocation();
  const portal = isPortalPath(pathname);
  if (isDesignReview(pathname)) return <AppRenderBoundary key="design-review"><PortalDesignReview /></AppRenderBoundary>;

  return (
    <AppRenderBoundary key={portal ? "portal" : "website"}>
      {portal ? (
        <PortalAppRouterHub />
      ) : (
        <>
          <AccessibilityTools />
          <App />
        </>
      )}
    </AppRenderBoundary>
  );
}

const app = (
  <React.StrictMode>
    <BrowserRouter>
      <ScrollToTop />
      <React.Suspense fallback={<RoutePlaceholder />}>
        <RootRouter />
      </React.Suspense>
    </BrowserRouter>
  </React.StrictMode>
);

const portal = isPortalPath(window.location.pathname);
const root = document.getElementById('root');

// Load only the requested site and page before replacing the server-rendered
// content. Public visits never initialize Clerk, private data, or portal CSS.
const initial = isDesignReview(window.location.pathname) ? PortalDesignReview.preload() : portal
  ? PortalAppRouterHub.preload()
  : Promise.all([App.preload(), preloadPublicRoute(window.location.pathname)]);

initial.then(() => {
  ReactDOM.createRoot(root).render(app);
}).catch(error => {
  console.error('MLS initial page import failed', error);
  ReactDOM.createRoot(root).render(
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#f7f3ef] p-6">
      <section className="rounded-2xl border border-[#d1c6bc] bg-white p-8 text-center">
        <img src="/logo.png" alt="Miqueas Language Solutions" className="mx-auto mb-5 h-16 w-auto" />
        <h1 className="text-xl font-bold">Unable to open this page</h1>
        <button type="button" onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-[#721100] px-5 py-3 font-bold text-white">Try again</button>
      </section>
    </main>
  );
});

// Warm the next route on intent, without downloading everything on page load.
const prefetch = event => {
  if (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || "")) return;
  const anchor = event.target.closest?.('a[href]');
  if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
  const url = new URL(anchor.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname) return;
  const pending = isPortalPath(url.pathname)
    ? PortalAppRouterHub.preload()
    : Promise.all([App.preload(), preloadPublicRoute(url.pathname)]);
  pending.catch(() => {});
};
for (const event of ['pointerover', 'pointerdown', 'focusin']) {
  document.addEventListener(event, prefetch, { passive: true });
}

// Pre-warm the most useful next pages during idle time on adequate connections.
// Never initialize the signed-in portal or preload routes on data-saving connections.
if (!portal && !navigator.connection?.saveData && !/(^|-)2g$|3g/.test(navigator.connection?.effectiveType || "")) {
  initial.then(() => {
    const warm = () => {
      if (document.visibilityState !== "visible") return;
      const targets = location.pathname === "/" ? ["/services", "/contact"] : location.pathname === "/services" ? ["/contact", "/clients/pricing-billing"] : [];
      targets.forEach(path => preloadPublicRoute(path).catch(() => {}));
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(warm, {timeout:2500});
    else window.setTimeout(warm, 1800);
  }).catch(() => {});
}

if ('serviceWorker' in navigator && import.meta.env.PROD && !isDesignReview(window.location.pathname)) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch((error) => {
      console.warn('MLS app service worker registration failed', error);
    });
  });
}
