import { ClerkLoaded, ClerkLoading, SignIn, SignInButton, SignedIn, SignedOut } from "@clerk/clerk-react";
import { Link, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { QuietSkeleton } from "../components/PortalEntryFrame";
import { ArrowLeft } from "lucide-react";
import PortalSetupNotice from "../components/PortalSetupNotice";
import { isClerkConfigured } from "../lib/env";
import logo from "../logo.png";
import "./Login.css";

const appearance = {
  variables: {
    colorPrimary: "#f3c49c",
    colorBackground: "transparent",
    colorInputBackground: "rgba(255,248,239,.10)",
    colorInputText: "#fff8ed",
    colorText: "#fff8ed",
    colorTextSecondary: "#e9dbcf",
    borderRadius: ".8rem",
  },
  elements: {
    rootBox: "w-full min-w-0 max-w-full",
    cardBox: "w-full min-w-0 max-w-full shadow-none",
    card: "w-full min-w-0 max-w-full px-2 py-4 shadow-none sm:px-4",
    headerTitle: "break-words text-xl leading-tight sm:text-2xl",
    headerSubtitle: "break-words text-sm leading-6",
    formFieldLabel: "break-words text-sm",
    formFieldInput: "w-full min-w-0 border text-base",
    formButtonPrimary: "min-h-12 w-full whitespace-normal px-4 text-sm leading-5",
    footerAction: "flex-wrap justify-center gap-x-1 text-center",
    footerActionText: "break-words",
    footerActionLink: "break-words",
  },
  layout: { logoPlacement: "none" },
};

function LoginPlaceholder() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 10000);
    return () => window.clearTimeout(timer);
  }, []);
  return <div className="mls-login-loading">
    <h2>Sign in</h2>
    <QuietSkeleton label="Preparing secure sign-in" rows={4} />
    {slow && <p role="alert">Can't connect? <button type="button" onClick={() => window.location.reload()}>Try again</button>.</p>}
  </div>;
}

export default function Login({ palette }) {
  if (!isClerkConfigured) return <PortalSetupNotice palette={palette} />;

  return (
    <>
      <ClerkLoaded>
        <SignedIn><Navigate to="/portal" replace /></SignedIn>
      </ClerkLoaded>

      <main className="mls-login-page">
        <div className="mls-login-background" aria-hidden="true" />
        <div className="mls-login-layout">
          <div className="mls-login-brand">
            <div className="mls-login-brand-header">
              <Link to="/" className="mls-login-logo" aria-label="Miqueas Language Solutions home">
                <img src={logo} alt="Miqueas Language Solutions" width="368" height="266" />
              </Link>
              <Link to="/" className="mls-login-return"><ArrowLeft size={16} aria-hidden="true" /> Back to website</Link>
            </div>
            <div className="mls-login-intro">
              <h1>MLS Portal</h1>
              <p>Secure access for clients, interpreters and staff.</p>
            </div>
          </div>

          <section className="mls-login-panel" aria-label="Secure sign in">
            <ClerkLoading>
              <LoginPlaceholder />
            </ClerkLoading>
            <ClerkLoaded>
              <SignedOut>
                <div className="mls-login-clerk">
                  <SignIn
                    routing="hash"
                    signUpUrl="/login"
                    fallbackRedirectUrl="/portal"
                    forceRedirectUrl="/portal"
                    signUpFallbackRedirectUrl="/portal"
                    signUpForceRedirectUrl="/portal"
                    appearance={appearance}
                  />
                </div>
                <div className="mls-login-fallback">
                  <span>Having trouble signing in?</span>
                  <SignInButton mode="redirect" forceRedirectUrl="/portal" fallbackRedirectUrl="/portal">
                    <button type="button">Use secure redirect</button>
                  </SignInButton>
                </div>
              </SignedOut>
            </ClerkLoaded>
            <nav className="mls-login-help" aria-label="Access help">
              <Link to="/contact">Need access help?</Link>
              <span aria-hidden="true">·</span>
              <Link to="/join-our-team">Apply as an interpreter</Link>
            </nav>
          </section>
        </div>
      </main>
    </>
  );
}
