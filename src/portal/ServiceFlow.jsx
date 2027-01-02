import { ChevronRight } from "lucide-react";
import { formatDate, pretty } from "./ui";
import { participantSummary } from "./servicePolicy.js";

export function TaskSwitch({ label, items, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map(([id, name]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={
            "min-h-11 rounded-xl border px-4 py-2 text-sm font-semibold transition focus-visible:outline-offset-4 " +
            (value === id
              ? "border-[#721100] bg-[#721100] text-white"
              : "border-slate-300 hover:border-[#dd7d00]")
          }
        >
          {name}
        </button>
      ))}
    </div>
  );
}

function Schedule({ a }) {
  return (
    <span className="block text-sm leading-6">
      {a.start_at ? formatDate(a.start_at) : "Date pending"}
      {a.end_at && " – " + formatDate(a.end_at)}
      {a.delivery_mode && " · " + a.delivery_mode}
      {a.priority && a.priority !== "standard" && " · " + pretty(a.priority)}
    </span>
  );
}

export function ServiceRow({
  assignment: a,
  client,
  status,
  onOpen,
  children,
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 transition hover:border-[#dd7d00]">
      <button
        type="button"
        onClick={() => onOpen(a)}
        className="flex min-h-11 w-full items-center gap-3 rounded-2xl p-4 text-left [overflow-wrap:anywhere] focus-visible:outline-offset-2"
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
          <span className="min-w-0">
            <strong className="block text-base">
              {[client, a.service_type || "Interpreter service"]
                .filter(Boolean)
                .join(" · ")}
            </strong>
            <Schedule a={a} />
          </span>
          <span className="rounded-lg bg-[#104958] px-3 py-1.5 text-sm font-semibold text-white">
            {status}
          </span>
        </span>
        <ChevronRight aria-hidden="true" size={18} className="shrink-0" />
      </button>
      {children && (
        <div className="flex flex-wrap gap-2 px-4 pb-3">{children}</div>
      )}
    </div>
  );
}

export function ServiceSummary({
  assignment: a,
  client,
  status,
  hint,
  children,
  team,
  role,
}) {
  const facts = [
    [
      "Location",
      a.delivery_mode === "VRI"
        ? null
        : [
            a.location_name,
            a.address_line_1,
            a.address_line_2,
            a.city,
            a.state,
            a.postal_code,
          ]
            .filter(Boolean)
            .join(", "),
    ],
    [
      "Contact",
      [a.onsite_contact_name, a.onsite_contact_phone]
        .filter(Boolean)
        .join(" · "),
    ],
    ["Participants", participantSummary(a)],
    [
      "Access",
      [
        a.specialty || a.setting,
        a.language_preferences || a.communication_preferences,
        a.cdi_requested && "CDI requested",
        a.team_requested && "Team requested",
      ]
        .filter(Boolean)
        .join(" · "),
    ],
    ["Your role", role && pretty(role)],
    [
      "Team",
      team
        ?.map(
          (link) =>
            [link.interpreters?.first_name, link.interpreters?.last_name]
              .filter(Boolean)
              .join(" ") || "MLS interpreter",
        )
        .join(", "),
    ],
    [
      "Reference",
      role
        ? null
        : [
            a.purchase_order_number && "PO " + a.purchase_order_number,
            a.client_reference,
          ]
            .filter(Boolean)
            .join(" · "),
    ],
    ["Details", a.description],
    ["Preparation", a.preparation_materials],
  ].filter(([, value]) => value);
  return (
    <section className="space-y-4 [overflow-wrap:anywhere]">
      <div>
        {client && <p className="mb-1 font-semibold">{client}</p>}
        <h3 className="text-2xl font-bold">
          {a.service_type || "Interpreter service"}
        </h3>
        <Schedule a={a} />
      </div>
      <div className="space-y-2 rounded-xl border border-l-4 border-slate-200 border-l-[#dd7d00] p-4">
        <h4 className="text-lg font-bold">{status}</h4>
        {hint && <p className="text-sm leading-6">{hint}</p>}
        {children}
      </div>
      <dl className="divide-y divide-slate-200">
        {facts.map(([name, value]) => (
          <div
            key={name}
            className="grid gap-1 py-3 text-sm leading-6 sm:grid-cols-[9rem_1fr]"
          >
            <dt className="font-semibold">{name}</dt>
            <dd className="min-w-0 whitespace-pre-wrap">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
