import { useAuth } from "@clerk/clerk-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function RequirePortalAuth({ children }) {
  const { isLoaded, isSignedIn } = useAuth();
  const [takingLonger, setTakingLonger] = useState(false);
  useEffect(() => {
    if (isLoaded) return;
    const timer = window.setTimeout(() => setTakingLonger(true), 10000);
    return () => window.clearTimeout(timer);
  }, [isLoaded]);

  // SignedIn and SignedOut both render nothing until Clerk is ready. Keep a
  // visible, fail-closed screen during that interval, including slow previews.
  if (!isLoaded) return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-[#f7f3ef] p-5">
      <section className="w-full max-w-lg rounded-3xl border border-[#d1c6bc] bg-white p-8 text-center shadow-xl" role="status" aria-live="polite">
        {!takingLonger && <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#721100]/20 border-t-[#721100]" aria-hidden="true" />}
        <h1 className="mt-4 text-xl font-black text-[#464747]">{takingLonger ? "Secure login is taking longer than expected" : "Connecting to MLS Portal"}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{takingLonger ? "We couldn't finish checking your account. Try refreshing, or return to the secure login page." : "We’re checking your account before opening your workspace."}</p>
        {takingLonger && <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => window.location.reload()} className="rounded-xl bg-[#721100] px-5 py-3 text-sm font-bold text-white">Refresh</button>
          <Link to="/login" className="rounded-xl border border-[#d1c6bc] px-5 py-3 text-sm font-bold text-[#464747]">Return to login</Link>
        </div>}
      </section>
    </main>
  );
  if (isSignedIn === true) return children;

  return (
    <section className="px-5 py-16 md:px-8 md:py-24">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-[#d1c6bc] bg-white p-8 text-center shadow-lg">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#dd7d00]">MLS secure portal</p>
        <h1 className="mt-3 text-3xl font-black text-[#464747]">Sign in required</h1>
        <p className="mt-4 text-sm leading-7 text-[#666]">
          Use the secure account invitation sent by MLS to access your client, interpreter, or administrative workspace.
        </p>
        <Link to="/login" className="mt-7 inline-flex rounded-full bg-[#721100] px-6 py-3 text-sm font-bold text-white shadow-sm">
          Go to Portal Login
        </Link>
      </div>
    </section>
  );
}
