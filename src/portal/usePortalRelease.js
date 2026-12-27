import { useEffect, useState } from "react";

// An open tab keeps its currently loaded JavaScript even after a deployment.
// Offer a reload rather than interrupting in-progress forms or uploads.
const release = import.meta.env.VITE_MLS_PORTAL_RELEASE || "";
export default function usePortalRelease(enabled = true) {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    if (!enabled || !release || import.meta.env.DEV) return;
    let disposed = false, checking = false;
    const check = async () => {
      if (disposed || checking || document.hidden || !navigator.onLine) return;
      checking = true;
      try {
        const response = await fetch("/portal-release.json", { cache: "no-store", credentials: "omit", headers: { Accept: "application/json" } });
        if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) return;
        const result = await response.json();
        if (!disposed && typeof result.release === "string" && result.release && result.release !== release) setAvailable(true);
      } catch { /* Offline and transient network failures are not updates. */ }
      finally { checking = false; }
    };
    check();
    const interval = window.setInterval(check, 90000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    window.addEventListener("online", check);
    return () => { disposed = true; window.clearInterval(interval); document.removeEventListener("visibilitychange", check); window.removeEventListener("focus", check); window.removeEventListener("online", check); };
  }, [enabled]);
  return available;
}
