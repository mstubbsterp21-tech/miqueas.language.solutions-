import { useEffect, useRef, useState } from "react";
import { useClerk, useSession } from "@clerk/clerk-react";
import { AlertTriangle, CheckCircle2, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import logo from "../logo.png";
import { createMLSApi } from "./api";

async function secureRequest(session, action, method = "GET", body) {
  return createMLSApi(session).operationsV2(action, method, body);
}

function IdleSignOut() {
  const { signOut } = useClerk();
  const [warning, setWarning] = useState(false);
  const deadline = useRef(Date.now() + 10 * 60 * 1000);
  const lastSignal = useRef(0);

  useEffect(() => {
    const reset = () => {
      const now = Date.now();
      if (now - lastSignal.current < 800) return;
      lastSignal.current = now;
      deadline.current = now + 10 * 60 * 1000;
      setWarning(false);
    };
    const events = ["pointerdown", "keydown", "touchstart", "wheel"];
    events.forEach((event) => window.addEventListener(event, reset, { passive: true }));
    const interval = window.setInterval(() => {
      const remaining = deadline.current - Date.now();
      if (remaining <= 0) signOut({ redirectUrl: "/login?reason=idle" });
      else if (remaining <= 60 * 1000) setWarning(true);
    }, 1000);
    return () => {
      events.forEach((event) => window.removeEventListener(event, reset));
      window.clearInterval(interval);
    };
  }, [signOut]);

  if (!warning) return null;
  return <div className="fixed inset-x-3 bottom-24 z-[260] mx-auto max-w-lg rounded-2xl border border-amber-300 bg-amber-50 p-4 shadow-2xl lg:bottom-5"><div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 shrink-0 text-amber-700" size={19} /><div className="min-w-0 flex-1"><p className="font-black text-amber-950">You will be signed out soon</p><p className="mt-1 text-sm leading-6 text-amber-800">MLS Portal signs out after 10 minutes without activity.</p></div><button type="button" onClick={() => { deadline.current = Date.now() + 10 * 60 * 1000; setWarning(false); }} className="rounded-xl bg-amber-800 px-3 py-2 text-xs font-black text-white">Stay signed in</button></div></div>;
}

export default function PortalSecurityGate({ children }) {
  const { session } = useSession();
  const { signOut } = useClerk();
  const currentSession = useRef(session);
  useEffect(() => { currentSession.current = session; }, [session]);
  const sessionId = session?.id;
  const [status, setStatus] = useState("checking");
  const [trustedSessionId, setTrustedSessionId] = useState(null);
  const [checkAttempt, setCheckAttempt] = useState(0);
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [emailHint, setEmailHint] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setStatus("checking");
    setError("");
    setSent(false);
    setCode("");
    setTrustedSessionId(null);
    secureRequest(currentSession.current, "deviceStatus").then((result) => {
      if (!active) return;
      setStatus(result.trusted ? "trusted" : "verify");
      if (result.trusted) setTrustedSessionId(sessionId);
    }).catch((reason) => {
      if (active) { setError(reason.message); setStatus("unavailable"); }
    });
    return () => { active = false; };
  }, [sessionId, checkAttempt]);

  async function sendCode() {
    setBusy(true); setError("");
    try {
      const result = await secureRequest(session, "beginDeviceVerification", "POST", {});
      setEmailHint(result.emailHint || "your email"); setSent(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : String(reason)); }
    finally { setBusy(false); }
  }

  async function verify(event) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await secureRequest(session, "verifyDevice", "POST", { code });
      setTrustedSessionId(session?.id);
      setStatus("trusted");
    } catch (reason) { setError(reason instanceof Error ? reason.message : String(reason)); }
    finally { setBusy(false); }
  }

  if (status === "trusted" && trustedSessionId === session?.id) return <><IdleSignOut />{children}</>;
  return <div className="flex min-h-[100dvh] items-center justify-center bg-[#24130e] p-4"><div className="w-full max-w-lg rounded-[2rem] border border-white/10 bg-[#f7f3ef] p-6 shadow-2xl md:p-9"><div className="flex items-center gap-4"><img src={logo} alt="Miqueas Language Solutions" className="h-14 w-auto" /><div><p className="text-xs font-black uppercase tracking-[.14em] text-[#dd7d00]">MLS Portal Security</p><h1 className="mt-1 text-2xl font-black text-slate-950">{status === "unavailable" ? "Security check unavailable" : "Verify this browser"}</h1></div></div>{status === "unavailable" ? <div className="mt-6 space-y-4"><p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800">{error || "The secure workspace is temporarily unavailable."}</p><button type="button" onClick={() => setCheckAttempt((attempt) => attempt + 1)} className="w-full rounded-2xl bg-[#721100] px-5 py-4 text-sm font-black text-white">Try again</button><button type="button" onClick={() => signOut({ redirectUrl: "/login" })} className="w-full py-2 text-sm font-bold text-slate-600">Return to login</button></div> : status === "checking" || (status === "trusted" && trustedSessionId !== session?.id) ? <div className="flex min-h-48 flex-col items-center justify-center"><Loader2 className="animate-spin text-[#721100]" size={32} /><p className="mt-4 text-sm font-bold text-slate-500">Checking this device…</p></div> : <><div className="mt-7 rounded-2xl border border-[#721100]/10 bg-white p-5"><div className="flex items-start gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#721100]/10 text-[#721100]"><LockKeyhole size={20} /></span><div><p className="font-black text-slate-900">New or unrecognized browser</p><p className="mt-1 text-sm leading-6 text-slate-500">We verify browsers that do not have an MLS trusted-device cookie. After verification, this browser stays trusted for up to 180 days.</p></div></div></div>{error && <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold leading-6 text-rose-800">{error}</div>}{!sent ? <button type="button" disabled={busy} onClick={sendCode} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-4 text-sm font-black text-white disabled:opacity-50">{busy ? <Loader2 className="animate-spin" size={17} /> : <Mail size={17} />}Send verification code</button> : <form onSubmit={verify} className="mt-5"><p className="text-center text-sm text-slate-500">Code sent to <strong>{emailHint}</strong></p><label className="mt-4 block text-sm font-black text-slate-700">Six-digit code<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-center text-2xl font-black tracking-[.25em] outline-none focus:border-[#dd7d00] focus:ring-4 focus:ring-[#dd7d00]/10" autoFocus /></label><button type="submit" disabled={busy || code.length !== 6} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-4 text-sm font-black text-white disabled:opacity-50">{busy ? <Loader2 className="animate-spin" size={17} /> : <CheckCircle2 size={17} />}Verify and continue</button><button type="button" disabled={busy} onClick={sendCode} className="mt-3 w-full py-2 text-xs font-black text-[#721100]">Send a new code</button></form>}<button type="button" onClick={() => signOut({ redirectUrl: "/login" })} className="mt-5 inline-flex w-full items-center justify-center gap-2 py-2 text-xs font-black text-slate-500"><ShieldCheck size={15} />Sign out instead</button></> }</div></div>;
}
