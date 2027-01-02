import { useState } from "react";
import { Field, INPUT, formatMoney } from "../ui";
import { ActionButton, SelectField } from "./shared";
import {
  clientRateGuide,
  timeDifferentials,
  rushDifferentials,
  formatRate,
  formatRush,
  formatTimeDifferential,
} from "../../content/clientRateGuide.js";
import {
  calculateAssignmentQuote,
  quoteDefaults,
} from "../../content/assignmentQuote.js";
import { zonedInputValue, zonedDateTimeToUtc } from "../timezones";

export default function QuoteEditor({
  assignments,
  v2,
  actions,
  saving,
  timeZone,
}) {
  const [id, select] = useState(
    () => sessionStorage.getItem("mls:quoteTarget") || "",
  );
  const a = assignments.find((x) => x.id === id);
  const [inputs, set] = useState(null);

  const existing = (v2?.quotes || []).find((x) => x.assignment_id === id);
  const defaults = a && quoteDefaults(a);
  const saved = existing?.quote_items?.find(
    (item) => item.item_type === "service",
  )?.metadata?.pricing;
  const q =
    inputs ||
    (a &&
    saved &&
    defaults.serviceId === saved.serviceId &&
    defaults.modality === saved.modality
      ? {
          ...defaults,
          rate: saved.rate,
          interpreters: Math.max(defaults.interpreters, saved.interpreters),
          description: saved.description,
          timeId: saved.timeId,
          rushId: saved.rushId,
          emergency: saved.emergency,
          travel: saved.travel,
          prep: saved.prep,
          remoteOneHour: defaults.duration <= 1 && saved.remoteOneHour,
          deposit: existing.deposit_amount,
          expires: existing.expires_at
            ? zonedInputValue(existing.expires_at, timeZone)
            : "",
        }
      : defaults);
  const estimate = q && calculateAssignmentQuote(q);
  const locked =
    existing &&
    !["draft", "changes_requested", "rejected", "expired"].includes(
      existing.status,
    );
  const options = assignments.map((x) => ({
    value: x.id,
    label: [
      x.clients?.organization_name,
      x.service_type,
      new Date(x.start_at).toLocaleString("en-US", { timeZone }),
      x.id.slice(0, 6),
    ]
      .filter(Boolean)
      .join(" · "),
  }));
  const drafts = (v2?.quotes || []).filter((x) => x.status === "draft");
  const change = (key, value) => set({ ...q, [key]: value });
  const field = (key, label, type = "number", props = {}) => (
    <Field name={label}>
      <input
        className={INPUT}
        type={type}
        {...(type === "number" ? { min: 0, step: "0.01" } : {})}
        {...props}
        value={q[key] ?? ""}
        onChange={(e) => change(key, e.target.value)}
      />
    </Field>
  );
  const choice = (key, label, rows, format) => (
    <Field name={label}>
      <select
        required
        className={INPUT}
        value={q[key]}
        onChange={(e) => change(key, e.target.value)}
      >
        <option value="">Choose</option>
        {rows.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name} · {format(r)}
          </option>
        ))}
      </select>
    </Field>
  );
  async function save(e) {
    e.preventDefault();
    if (!estimate) return;
    try {
      await actions.createQuote({
        assignmentId: id,
        pricing: q,
        items: estimate.items,
        depositAmount: +q.deposit || 0,
        expiresAt: q.expires ? zonedDateTimeToUtc(q.expires, timeZone) : null,
        terms:
          "Payment due 15 calendar days from invoice unless agreed otherwise. Cancellation as a percentage of booked service fees — over 72 hours 0%, 24–72 hours 50%, under 24 hours 100%.",
      });
    } catch {
      return;
    }
    set(null);
    select("");
    sessionStorage.removeItem("mls:quoteTarget");
  }
  return (
    <div className="mt-5 space-y-5">
      <form id="mls-quote-editor" onSubmit={save} className="grid gap-4">
        <Field name={"Assignment · " + timeZone}>
          <SelectField
            options={options}
            value={id}
            onChange={(e) => {
              select(e.target.value);
              set(null);
            }}
          />
        </Field>
        {locked && (
          <p role="status">
            {existing.quote_number} · {existing.status} ·{" "}
            {formatMoney(existing.total_amount)}
          </p>
        )}
        {existing?.client_note && (
          <p>Client feedback · {existing.client_note}</p>
        )}
        {a && !locked && (
          <>
            <p>
              {clientRateGuide.find((s) => s.id === q.serviceId)?.name ||
                "Individual quote"}{" "}
              · {q.modality === "remote" ? "Remote" : "In person"} ·{" "}
              {Number(q.duration.toFixed(2))} scheduled hours
            </p>
            {field("description", "Service description", "text", {
              required: true,
            })}
            <div className="grid gap-3 sm:grid-cols-2">
              {field("interpreters", "Interpreters", "number", {
                required: true,
                min: quoteDefaults(a).interpreters,
                step: 1,
              })}
              {field(
                "rate",
                "Hourly rate · " +
                  (q.serviceId === "custom"
                    ? "enter agreed price"
                    : formatRate(
                        clientRateGuide.find((s) => s.id === q.serviceId)[
                          q.modality
                        ],
                      )),
                "number",
                {
                  required: true,
                  min:
                    clientRateGuide.find((s) => s.id === q.serviceId)?.[
                      q.modality
                    ][0] || 0.01,
                },
              )}
              {choice(
                "timeId",
                "Day or time",
                timeDifferentials,
                formatTimeDifferential,
              )}
              {choice(
                "rushId",
                "Booking notice",
                rushDifferentials,
                formatRush,
              )}
              {q.rushId === "under4" &&
                field("emergency", "Emergency %", "number", {
                  min: 75,
                  max: 100,
                  required: true,
                })}
              {field("expires", "Expires · " + timeZone, "datetime-local")}
            </div>
            <details key={id} open={Boolean(Number(q.travel)||Number(q.prep)||Number(q.deposit))}>
              <summary className="cursor-pointer py-3 font-semibold">Travel, preparation and deposit</summary>
              <div className="grid gap-4 sm:grid-cols-3">
              {field("travel", "Travel incl. mileage ($)")}
              {field("prep", "Preparation ($)")}
              {field("deposit", "Deposit ($)", "number", {
                max: estimate?.total,
              })}
              </div>
              <p className="mt-2 text-sm">Use the applicable IRS mileage rate for travel.</p>
            </details>
            <p className="text-sm">Check holidays and emergencies. One time premium applies across all hours. Notice starts at request creation.</p>
            {q.modality === "remote" && q.duration <= 1 && (
              <label>
                <input
                  type="checkbox"
                  checked={q.remoteOneHour}
                  onChange={(e) => change("remoteOneHour", e.target.checked)}
                />{" "}
                MLS confirmed the one-hour remote minimum
              </label>
            )}
            <div aria-live="polite" className="space-y-2 rounded-xl border p-4">
              {estimate ? (
                <>
                  {estimate.items.map((i) => (
                    <p className="flex flex-wrap justify-between gap-2 text-sm" key={i.description}>
                      <span>{i.description}</span><span>{formatMoney(i.amount)}</span>
                    </p>
                  ))}
                  <strong className="block border-t pt-3 text-lg">Total {formatMoney(estimate.total)}</strong>
                </>
              ) : (
                "Check the schedule, rate, staffing and fees."
              )}
            </div>
            <ActionButton type="submit" disabled={saving || !estimate}>
              Save quote
            </ActionButton>
          </>
        )}
      </form>
      {drafts.map((d) => (
        <article key={d.id} className="space-y-3 rounded-xl border p-4">
          <strong>
            {d.quote_number} · {d.clients?.organization_name} ·{" "}
            {formatMoney(d.total_amount)}
          </strong>
          <p>{options.find((x) => x.value === d.assignment_id)?.label}</p>
          {d.quote_items?.map((i) => (
            <p key={i.id}>
              <span>{i.description}</span><span>{formatMoney(i.amount)}</span>
            </p>
          ))}
          <p>
            Deposit {formatMoney(d.deposit_amount || 0)} ·{" "}
            {d.expires_at
              ? new Date(d.expires_at).toLocaleString()
              : "No expiration"}
          </p>
          {Number(d.total_amount) <= 0 && (
            <p>Recalculate this draft with a positive rate before sending.</p>
          )}
          <ActionButton
            tone="soft"
            onClick={() => {
              select(d.assignment_id);
              set(null);
              document
                .getElementById("mls-quote-editor")
                ?.scrollIntoView({ block: "center" });
            }}
          >
            Review draft
          </ActionButton>
          <ActionButton
            disabled={
              saving || !d.quote_items?.length || Number(d.total_amount) <= 0
            }
            onClick={() => actions.sendQuote(d.id).catch(() => {})}
          >
            Send quote to client
          </ActionButton>
        </article>
      ))}
    </div>
  );
}
