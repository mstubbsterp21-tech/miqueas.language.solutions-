// Only used by the isolated visual test's Vite server. Never imported by the website.
export function useSession() { return { session: null, isLoaded: true }; }
export function useAuth() { const state = new URLSearchParams(window.location.search).get("auth"); return { isLoaded: state !== "pending", isSignedIn: state === "signed-in" }; }
export function useUser() { return { user: null, isLoaded: true }; }
export function SignedIn({ children }) { return children; }
export function SignedOut() { return null; }
export function SignOutButton({ children }) { return children; }
export function UserButton() { return null; }
