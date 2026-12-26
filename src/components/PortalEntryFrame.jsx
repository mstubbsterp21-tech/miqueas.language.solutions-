import { useEffect, useState } from "react";
import "./PortalEntryFrame.css";

export function QuietSkeleton({ label = "Preparing information", rows = 3, className = "" }) {
  return <div className={`mls-quiet-skeleton ${className}`} role="status" aria-label={label} aria-busy="true">
    <span className="sr-only">{label}</span>
    <div aria-hidden="true" className="mls-quiet-skeleton-lines">
      {Array.from({ length: rows }, (_, index) => <span key={index} />)}
    </div>
  </div>;
}

export default function PortalEntryFrame({ label = "Preparing your secure workspace", recovery = true }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!recovery) return;
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, [recovery]);
  return <main className="mls-entry-frame" data-mls-entry="true">
    <section className="mls-entry-card">
      <img src="/logo.png" width="160" height="116" alt="Miqueas Language Solutions" />
      <h1>MLS Portal</h1>
      {slow ? <div role="alert" className="mls-entry-recovery">
        <p>The secure connection is taking longer than expected.</p>
        <button type="button" onClick={() => window.location.reload()}>Try again</button>
        <a href="/login">Return to login</a>
      </div> : <QuietSkeleton label={label} />}
    </section>
  </main>;
}
