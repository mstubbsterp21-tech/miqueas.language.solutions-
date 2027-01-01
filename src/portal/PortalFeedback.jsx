import { useRef, useState } from "react";
import {
  CheckCircle2, Lightbulb, Loader2, PencilLine, Send,
  Trash2,
} from "lucide-react";
import { Card, Field, INPUT, cx } from "./ui";

const REQUEST_TYPES = [
  ["request_new_feature", "Add a feature", Lightbulb],
  ["update_existing_feature", "Improve or fix", PencilLine],
  ["remove_existing_feature", "Remove a feature", Trash2],
];

const FEEDBACK_CATEGORIES = [
  "Home & Dashboard",
  "Assignments & Opportunities",
  "Requests & Scheduling",
  "Communications & Notifications",
  "People & Profiles",
  "Payments, Billing & Finance",
  "Documents & Compliance",
  "Settings & Customization",
  "Mobile App & Push Notifications",
  "Accessibility & Usability",
  "Other",
];

const EMPTY = {
  requestType: "request_new_feature",
  category: "",
  comments: "",
};

export default function PortalFeedback({ role, saving = false, submit, onMessage }) {
  const [draft, setDraft] = useState(EMPTY);
  const [status, setStatus] = useState("");
  const sending = useRef(false);
  const busy = saving || status === "sending";
  const length = draft.comments.trim().length;

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || sending.current || !draft.category || length < 10) return;
    sending.current = true;
    setStatus("sending");
    try {
      await submit({ ...draft, comments: draft.comments.trim() });
      setDraft(EMPTY);
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  return (
    <div className="mls-feedback mx-auto max-w-3xl">
      <Card>
        <form onSubmit={handleSubmit} onChange={() => setStatus("")} aria-busy={busy} className="space-y-5">
          <fieldset disabled={busy}>
            <legend className="text-lg font-semibold">What would you change?</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {REQUEST_TYPES.map(([value, label, Icon]) => (
                <label key={value} className="feedback-choice">
                  <input type="radio" name="portal-feedback-request-type" value={value}
                    checked={draft.requestType === value}
                    onChange={() => setDraft({ ...draft, requestType: value })} />
                  <Icon size={17} />{label}
                </label>
              ))}
            </div>
          </fieldset>

          <Field name="Portal Area" required>
            <select disabled={busy}
              required
              value={draft.category}
              onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))}
              className={INPUT}
            >
              <option value="">Choose a category</option>
              {FEEDBACK_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </Field>

          <Field name="Your Feedback" required help={`${length < 10 ? (10 - length) + " more characters needed · " : ""}${draft.comments.length}/4000`}>
            <textarea disabled={busy}
              required
              minLength={10}
              maxLength={4000}
              value={draft.comments}
              onChange={(event) => setDraft((current) => ({ ...current, comments: event.target.value }))}
              placeholder={draft.requestType === "update_existing_feature" ? "What happened? What did you expect instead?" : draft.requestType === "remove_existing_feature" ? "What gets in your way, and where?" : "What would help you get your work done?"}
              className={cx(INPUT, "min-h-36 resize-y leading-6")}
            />
          </Field>

          <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="min-w-0 text-xs leading-5 text-slate-500">
              Submitted as <b className="capitalize text-slate-700">{role}</b>
            </p>
            <button
              type="submit"
              disabled={busy || !draft.category || draft.comments.trim().length < 10}
              className="inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#721100] px-5 py-3 text-sm font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {busy ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
              {busy ? "Submitting…" : "Send feedback"}
            </button>
          </div>

          {status === "sent" && (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold leading-6 text-emerald-800" role="status">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              Thank you. Your feedback has been submitted to MLS.
            </div>
          )}
          {status === "error" && <p role="alert">Couldn’t send your feedback. Your draft is here. Try again.</p>}
        </form>
        <p className="mt-5 text-sm">Leave out private details. For urgent service, safety or payment issues, {onMessage ? <button type="button" className="underline" onClick={onMessage}>open Communications</button> : "use Communications"}.</p>
      </Card>
    </div>
  );
}
