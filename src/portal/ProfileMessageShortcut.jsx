import { useState } from "react";
import { useSession } from "@clerk/clerk-react";
import { AlertCircle, Loader2, MessageSquare } from "lucide-react";

function profileLabel(profileType, profile = {}) {
  if (profileType === "client") {
    return profile.organization_name || profile.primary_contact_name || profile.email || "this client";
  }
  return `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || profile.email || "this interpreter";
}

export default function ProfileMessageShortcut({
  profileType,
  profile = {},
  targetClerkUserId = "",
  onNavigate,
  selfService = false,
}) {
  const { session } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const label = profileLabel(profileType, profile);
  const unavailable = !selfService && !targetClerkUserId;

  async function request(action, payload) {
    const token = await session?.getToken();
    if (!token) throw new Error("Sign in is required.");
    const response = await fetch(`/api/operations-v2?action=${encodeURIComponent(action)}`, {
      method: payload ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(payload ? { "Content-Type": "application/json" } : {}),
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || `Messaging request failed (${response.status}).`);
    return result;
  }

  async function openThread() {
    if (unavailable) return;
    setBusy(true);
    setError("");
    try {
      let recipientId = targetClerkUserId;
      let conversationId = "";
      const communications = await request("loadCommunications");

      if (selfService) {
        const admin = (communications.contacts || []).find((contact) => contact.role === "admin");
        if (!admin) throw new Error("No MLS admin messaging contact is available yet.");
        recipientId = admin.clerkUserId;
      }

      const existing = (communications.conversations || []).find(
        (conversation) => conversation.participant?.otherId === recipientId,
      );
      if (existing) {
        conversationId = existing.id;
      } else {
        const created = await request("createConversation", { recipientClerkUserId: recipientId });
        conversationId = created.conversation?.id || "";
      }

      const url = new URL(window.location.href);
      url.searchParams.set("section", "communications");
      if (conversationId) url.searchParams.set("conversation", conversationId);
      window.history.replaceState({}, "", url);
      onNavigate?.("communications");
    } catch (messageError) {
      setError(messageError instanceof Error ? messageError.message : String(messageError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="profile-message">
      {unavailable ? <p className="text-sm">Messaging unavailable until activation</p> : (
        <button type="button" onClick={openThread} disabled={busy}
          aria-label={selfService ? "Message MLS" : "Send Message to " + label}>
          {busy ? <Loader2 size={16} className="animate-spin" /> : <MessageSquare size={16} />}
          {busy ? "Opening…" : selfService ? "Message MLS" : "Send Message"}
        </button>
      )}
      {error && <p role="alert" className="mt-2 flex max-w-xs gap-2 text-sm"><AlertCircle size={17}/>{error}</p>}
    </div>
  );
}
