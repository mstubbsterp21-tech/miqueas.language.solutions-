// Only used by the isolated visual test's Vite server. Never imported by the website.
const fixtureSession = { getToken: async () => "synthetic-token" };
export function useSession() { return { session: new URLSearchParams(window.location.search).get("messaging") === "1" ? fixtureSession : null, isLoaded: true }; }
export function useAuth() { const state = new URLSearchParams(window.location.search).get("auth"); return { isLoaded: state !== "pending", isSignedIn: state === "signed-in" }; }
export function useUser() { return { user: null, isLoaded: true }; }
export function SignedIn({ children }) { const state = new URLSearchParams(window.location.search).get("auth"); return !state || state === "signed-in" ? children : null; }
export function SignedOut({ children }) { return new URLSearchParams(window.location.search).get("auth") === "signed-out" ? children : null; }
export function SignOutButton({ children }) { return children; }
export function UserButton() { return null; }

export function ClerkLoaded({ children }) { return new URLSearchParams(window.location.search).get("auth") === "pending" ? null : children; }
export function ClerkLoading({ children }) { return new URLSearchParams(window.location.search).get("auth") === "pending" ? children : null; }
export function SignInButton({ children, mode, forceRedirectUrl }) { return <div data-testid="redirect-login" data-mode={mode} data-destination={forceRedirectUrl}>{children}</div>; }
export function SignIn({ appearance, routing, forceRedirectUrl }) {
  return <div className="cl-rootBox" data-testid="sign-in-fixture" data-routing={routing} data-destination={forceRedirectUrl} style={{ color: appearance.variables.colorText }}>
    <div className="cl-cardBox" style={{ background: appearance.variables.colorBackground }}>
      <div className="cl-card">
        <header className="text-center"><h2 className="cl-headerTitle text-xl">Sign in to Miqueas Language Solutions</h2><p className="cl-headerSubtitle mt-2 text-sm text-slate-600">Welcome back! Please sign in to continue</p></header>
        <div className="mt-8"><label htmlFor="fixture-email" className="block text-sm">Email address or username</label><input id="fixture-email" type="email" className="cl-formFieldInput mt-2 w-full rounded-xl border border-slate-300 px-3" placeholder="Enter email or username" /></div>
        <button className="cl-formButtonPrimary mt-6 w-full rounded-xl font-bold text-white" style={{ background: appearance.variables.colorPrimary }} type="button">Continue</button>
      </div>
      <div className="cl-footer mt-4 border-t border-slate-200 py-4 text-center text-xs text-slate-600">Don't have an account? <span className="font-semibold">Sign up</span></div>
      <div className="pb-4 text-center text-xs text-slate-500">Secured by Clerk</div>
    </div>
  </div>;
}
