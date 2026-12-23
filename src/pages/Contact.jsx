import InterpreterRequestForm from "../components/InterpreterRequestForm";
import { Link, useSearchParams } from "react-router-dom";
import { INTERPRETER_REQUEST_SERVICE_OPTIONS, INTERPRETER_REQUEST_SETTING_OPTIONS } from "../requestFormConfig";
import { ArrowRight, CalendarDays, Mail, Phone } from "lucide-react";

export default function Contact({ palette }) {
  const [searchParams] = useSearchParams();
  const requestedService = searchParams.get("service") || "";
  const requestedSetting = searchParams.get("setting") || "";
  const initialValues = {
    serviceNeeded: INTERPRETER_REQUEST_SERVICE_OPTIONS.includes(requestedService) ? requestedService : "",
    setting: INTERPRETER_REQUEST_SETTING_OPTIONS.includes(requestedSetting) ? requestedSetting : "",
  };

  return (
    <div className="mls-editorial-page bg-white">
      <section className="border-b" style={{ backgroundColor: "var(--mls-muted-surface)", borderColor: palette.border }}>
        <div className="mx-auto max-w-6xl">
          <p className="mls-premium-kicker">Contact MLS</p>
          <h1 className="mt-3 max-w-4xl" style={{ color: palette.charcoal }}>Request communication access.</h1>
          <p className="mls-premium-copy mt-4 max-w-2xl">Share what you know about your assignment. We’ll review the request, service fit and availability before confirming a quote.</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#request-form" className="mls-premium-button">Start a request <ArrowRight size={17} aria-hidden="true" /></a>
            <a href="#info-session" className="mls-premium-secondary">Book an information session</a>
          </div>
        </div>
      </section>
      <section id="request-form" aria-labelledby="request-form-heading">
        <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12">
          <div className="min-w-0">
            <h2 id="request-form-heading" className="mls-premium-heading">Start your request</h2>
            <p className="mls-premium-copy mt-3 mb-6">You can review your answers before submitting. A request is not a confirmed booking.</p>
            {(initialValues.serviceNeeded || initialValues.setting) && (
              <div className="mb-5 rounded-lg border px-4 py-3 text-sm leading-6" style={{ backgroundColor: "var(--mls-muted-surface)", color: palette.body, borderColor: palette.border }}>
                <strong>Preselected:</strong> {[initialValues.serviceNeeded, initialValues.setting].filter(Boolean).join(" · ")}. You can change this in the form.
              </div>
            )}
            <div className="mls-contact-form-panel">
              <InterpreterRequestForm palette={palette} initialValues={initialValues} />
            </div>
          </div>
          <aside className="mls-contact-side min-w-0">
            <h2 className="text-xl font-bold" style={{ color: palette.charcoal }}>Need a faster response?</h2>
            <p className="mt-3 text-sm leading-6" style={{ color: palette.body }}>For a time-sensitive request, contact MLS directly. Availability is subject to review.</p>
            <div className="mt-4">
              <a href="tel:+13213798010"><Phone size={18} aria-hidden="true" className="shrink-0" />(321) 379-8010</a>
              <a href="mailto:m.stubbs@miqueaslanguagesolutions.com"><Mail size={18} aria-hidden="true" className="shrink-0" />m.stubbs@miqueaslanguagesolutions.com</a>
            </div>
            <div className="mt-5 border-t pt-5">
              <h3 className="font-semibold" style={{ color: palette.charcoal }}>Not sure which service fits?</h3>
              <Link to="/services#service-finder">Find the right service <ArrowRight size={16} aria-hidden="true" /></Link>
              <a href="#info-session"><CalendarDays size={18} aria-hidden="true" />Book an information session</a>
            </div>
          </aside>
        </div>
      </section>
      <section id="info-session" className="border-t" style={{ backgroundColor: "var(--mls-muted-surface)", borderColor: palette.border }} aria-labelledby="info-session-heading">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,.7fr)_minmax(0,1.3fr)] lg:gap-12">
          <div>
            <p className="mls-premium-kicker">Let’s talk</p>
            <h2 id="info-session-heading" className="mls-premium-heading mt-3">Book an information session.</h2>
            <p className="mls-premium-copy mt-4">Discuss your communication needs, preparation details and the best service option before making a request.</p>
            <p className="mt-5 text-sm leading-6" style={{ color: palette.body }}>For urgent needs, use the direct contact options above.</p>
            <a href="https://calendar.google.com/calendar/appointments/schedules/AcZssZ1IsSpbyLU-AVkN8IohbJ0DKcNBJo_wdJs2eqwCrx1NHTZfuFR1vqbekuvpgMVMISqFqcIVDlh4?gv=true" target="_blank" rel="noopener noreferrer" className="mls-premium-secondary mt-3">Open scheduler in a new tab <ArrowRight size={15} aria-hidden="true" /></a>
          </div>
          <div className="overflow-hidden rounded-xl border" style={{ borderColor: palette.border, backgroundColor: palette.white }}>
            <iframe
              src="https://calendar.google.com/calendar/appointments/schedules/AcZssZ1IsSpbyLU-AVkN8IohbJ0DKcNBJo_wdJs2eqwCrx1NHTZfuFR1vqbekuvpgMVMISqFqcIVDlh4?gv=true"
              style={{ border: 0, display: "block" }}
              width="100%" height="720" loading="lazy"
              title="Google Calendar Appointment Scheduling"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
