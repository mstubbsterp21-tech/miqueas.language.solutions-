import { LogOut } from "lucide-react";
import { SignedIn, SignOutButton, UserButton } from "@clerk/clerk-react";
import { Link } from "react-router-dom";

export default function AuthStatus({ palette }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        to="/login"
        className="rounded-2xl px-4 py-2.5 text-sm font-semibold leading-tight text-white transition hover:-translate-y-0.5"
        style={{ backgroundColor: palette.burgundy }}
      >
        Portal Login
      </Link>

      <SignedIn>
        <Link
          to="/portal"
          className="rounded-2xl px-4 py-2.5 text-sm font-semibold leading-tight text-white transition hover:-translate-y-0.5"
          style={{ backgroundColor: palette.actionGold }}
        >
          Open Portal
        </Link>
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white shadow-sm">
          <UserButton
            afterSignOutUrl="/login"
            appearance={{
              elements: {
                avatarBox: "h-9 w-9",
                userButtonTrigger: "h-10 w-10 focus:shadow-none",
              },
            }}
          />
        </div>
      </SignedIn>
    </div>
  );
}

export function PortalSignOutButton() {
  return (
    <SignOutButton redirectUrl="/login">
      <button type="button" aria-label="Sign out" title="Sign out" className="mls-signout">
        <LogOut size={16}/> Sign out
      </button>
    </SignOutButton>
  );
}
