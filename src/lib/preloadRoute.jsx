import { lazy, useState } from "react";

// A fulfilled import renders synchronously, so direct loads keep the server's
// readable HTML until the actual page can be committed. Navigation still uses
// React's transition-aware Suspense for a route that hasn't been visited.
export function preloadable(importer, pick = module => module.default) {
  let component;
  let pending;
  function preload() {
    if (!pending) pending = importer().then(module => {
      component = pick(module);
      return { default: component };
    }).catch(error => { pending = undefined; throw error; });
    return pending;
  }
  const Lazy = lazy(preload);
  function Page(props) {
    const [Ready] = useState(() => component || Lazy);
    return <Ready {...props} />;
  }
  Page.preload = preload;
  return Page;
}

export function isPortalPath(pathname) {
  return /^\/(?:portal|login|admin\/interpreters)(?:\/|$|\.)/.test(pathname);
}
