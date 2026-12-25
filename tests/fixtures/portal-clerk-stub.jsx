// Only used by the isolated visual test's Vite server. Never imported by the website.
export function useSession() { return { session: null, isLoaded: true }; }
export function useAuth() { return { isLoaded: true, isSignedIn: false }; }
export function useUser() { return { user: null, isLoaded: true }; }
export function SignedIn({ children }) { return children; }
export function SignedOut() { return null; }
export function SignOutButton({ children }) { return children; }
export function UserButton() { return null; }
