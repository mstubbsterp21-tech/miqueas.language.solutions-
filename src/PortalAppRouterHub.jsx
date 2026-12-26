import { Suspense, useEffect } from "react";
import { ClerkProvider } from "@clerk/clerk-react";
import { preloadable } from "./lib/preloadRoute";
import PortalEntryFrame from "./components/PortalEntryFrame";
import Login from "./pages/Login";
import "./portal/portal-theme.css";
import "./portal/fluid-card-editor.css";
import "./portal/premium.css";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import PortalSetupNotice from "./components/PortalSetupNotice";
import RequirePortalAuth from "./components/RequirePortalAuth";
import PortalSecurityGate from "./portal/PortalSecurityGate";
import { clerkPublishableKey, isClerkConfigured } from "./lib/env";

const MLSWebAppHub = preloadable(() => import("./pages/MLSWebAppHub"));

const appPalette = {
  burgundy: "#721100",
  gold: "#dd7d00",
  charcoal: "#464747",
  white: "#ffffff",
  softGray: "#f5f5f5",
  border: "#d1c6bc",
  body: "#444444",
};

function ensureMeta(name, content) {
  let element = document.head.querySelector(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute("name", name);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function PortalRoutes() {
  const { pathname } = useLocation();
  // Fetch workspace code in parallel with Clerk/device checks. The component
  // itself remains behind both authorization gates.
  useEffect(() => {
    if (pathname === "/portal") MLSWebAppHub.preload().catch(() => {});
  }, [pathname]);
  useEffect(() => {
    let manifest = document.head.querySelector('link[rel="manifest"]');
    if (!manifest) {
      manifest = document.createElement("link");
      manifest.setAttribute("rel", "manifest");
      document.head.appendChild(manifest);
    }
    manifest.setAttribute("href", "/manifest.webmanifest");
    ensureMeta("theme-color", "#721100");
    ensureMeta("apple-mobile-web-app-capable", "yes");
    ensureMeta("apple-mobile-web-app-status-bar-style", "black-translucent");
    ensureMeta("apple-mobile-web-app-title", "MLS");
    ensureMeta("robots", "noindex, nofollow, noarchive");
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `https://miqueaslanguagesolutions.com${window.location.pathname}`);
    document.title = window.location.pathname.startsWith("/login") ? "MLS Secure Login" : "MLS Secure Portal";
    document.documentElement.style.backgroundColor = "#24130e";
    return () => { document.documentElement.style.removeProperty("background-color"); };
  }, []);

  return (
    <Suspense fallback={<PortalEntryFrame />}>
      <Routes>
        <Route path="/login/*" element={<Login palette={appPalette} />} />
        <Route
          path="/portal"
          element={isClerkConfigured
            ? <RequirePortalAuth><PortalSecurityGate><MLSWebAppHub /></PortalSecurityGate></RequirePortalAuth>
            : <PortalSetupNotice palette={appPalette} />}
        />
        <Route path="/admin/interpreters" element={<Navigate to="/portal?section=people" replace />} />
        <Route path="/admin/interpreters/:interpreterId" element={<Navigate to="/portal?section=people" replace />} />
        <Route path="*" element={<Navigate to="/portal" replace />} />
      </Routes>
    </Suspense>
  );
}


export default function PortalAppRouterHub() {
  if (!isClerkConfigured) return <PortalRoutes />;
  const hostname = window.location.hostname;
  const isVercelPreview = hostname.endsWith(".vercel.app") && hostname !== "miqueas-language-solutions.vercel.app";
  const props = isVercelPreview ? {
    publishableKey: clerkPublishableKey, isSatellite: true, domain: hostname,
    signInUrl: "https://miqueaslanguagesolutions.com/login",
    signUpUrl: "https://miqueaslanguagesolutions.com/login",
    afterSignOutUrl: "https://miqueaslanguagesolutions.com/login",
  } : { publishableKey: clerkPublishableKey };
  return <ClerkProvider {...props}><PortalRoutes /></ClerkProvider>;
}
