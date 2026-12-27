import { useState } from "react";
import InterpreterRequestForm from "../components/InterpreterRequestForm";
import { Link, useSearchParams } from "react-router-dom";
import { INTERPRETER_REQUEST_SERVICE_OPTIONS, INTERPRETER_REQUEST_SETTING_OPTIONS } from "../requestFormConfig";
import { ArrowRight, CalendarDays, Mail, MapPin, Phone } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const schedulerUrl = "https://calendar.google.com/calendar/appointments/schedules/AcZssZ1IsSpbyLU-AVkN8IohbJ0DKcNBJo_wdJs2eqwCrx1NHTZfuFR1vqbekuvpgMVMISqFqcIVDlh4?gv=true";

function Reveal({ children, className = "" }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className={className}
      initial={reduced ? false : { y: 10 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: .12 }}
      transition={{ duration: reduced ? 0 : .55, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

export default function Contact({ palette }) {
  const [showScheduler, setShowScheduler] = useState(false);
  const [searchParams] = useSearchParams();
  const requestedService = searchParams.get("service") || "";
  const requestedSetting = searchParams.get("setting") || "";
  const initialValues = {
    serviceNeeded: INTERPRETER_REQUEST_SERVICE_OPTIONS.includes(requestedService) ? requestedService : "",
    setting: INTERPRETER_REQUEST_SETTING_OPTIONS.includes(requestedSetting) ? requestedSetting : "",
  };

  return (
    <div className="mls-public-site mls-editorial-page mls-contact-page">
      <section className="mls-contact-hero" aria-labelledby="contact-heading">
        <div className="mls-contact-hero-media" aria-hidden="true">
          <img src="/contact-hero.webp" alt="" width="1672" height="941" fetchPriority="high" decoding="async" />
        </div>
        <div className="mls-contact-frame">
          <div className="mls-contact-hero-copy">
            <p className="mls-premium-kicker">Contact MLS</p>
            <h1 id="contact-heading" className="mt-4">Let’s connect.</h1>
            <p className="mls-premium-copy mt-5">Request interpreting or translation services, or talk with us about your communication access needs.</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a href="#request-form" className="mls-premium-button">Request services <ArrowRight size={17} aria-hidden="true" /></a>
              <a href="#info-session" className="mls-premium-secondary">Book an information session</a>
            </div>
          </div>
        </div>
      </section>

      <section className="mls-contact-details" aria-label="Contact details">
        <div className="mls-contact-frame mls-contact-details-grid">
          <a className="mls-contact-method" href="tel:+13213798010">
            <Phone size={23} strokeWidth={1.7} aria-hidden="true" />
            <div><span className="mls-contact-method-label">Call us</span><span className="mls-contact-method-value">(321) 379-8010</span></div>
            <ArrowRight className="mls-contact-method-arrow" size={17} aria-hidden="true" />
          </a>
          <a className="mls-contact-method" href="mailto:m.stubbs@miqueaslanguagesolutions.com">
            <Mail size={23} strokeWidth={1.7} aria-hidden="true" />
            <div><span className="mls-contact-method-label">Email us</span><span className="mls-contact-method-value">m.stubbs@miqueaslanguagesolutions.com</span></div>
            <ArrowRight className="mls-contact-method-arrow" size={17} aria-hidden="true" />
          </a>
          <address className="mls-contact-method not-italic">
            <MapPin size={23} strokeWidth={1.7} aria-hidden="true" />
            <div><span className="mls-contact-method-label">Mailing address</span><span className="mls-contact-method-value">10226 Curry Ford Rd, Suite 107 PMB 1006<br />Orlando, FL 32825, United States</span></div>
          </address>
        </div>
      </section>

      <section id="request-form" aria-labelledby="request-form-heading">
        <div className="mls-contact-frame mls-contact-request-grid">
          <Reveal className="min-w-0">
            <h2 id="request-form-heading" className="mls-premium-heading">Request a service</h2>
            <p className="mls-premium-copy mt-3 mb-6">Tell us about the service you need. You’ll be able to review your answers before submitting.</p>
            {(initialValues.serviceNeeded || initialValues.setting) && (
              <div className="mb-5 rounded-lg border px-4 py-3 text-sm leading-6" style={{ backgroundColor: "var(--mls-muted-surface)", color: palette.body, borderColor: palette.border }}>
                <strong>Preselected:</strong> {[initialValues.serviceNeeded, initialValues.setting].filter(Boolean).join(" · ")}. You can change this in the form.
              </div>
            )}
            <div className="mls-contact-form-panel">
              <InterpreterRequestForm palette={palette} initialValues={initialValues} />
            </div>
          </Reveal>
          <aside className="mls-contact-request-aside min-w-0">
            <h3>What happens next?</h3>
            <p>MLS reviews your request for fit, preparation and availability before following up with next steps. Submitting a request does not confirm a booking.</p>
            <div className="mls-contact-aside-rule">
              <h3>Time-sensitive request?</h3>
              <p>For urgent needs, please <a href="tel:+13213798010">call</a> or <a href="mailto:m.stubbs@miqueaslanguagesolutions.com">email</a> MLS directly.</p>
            </div>
            <div className="mls-contact-aside-rule">
              <h3>Not sure which service fits?</h3>
              <Link to="/services#service-finder" className="mls-premium-secondary">Find the right service <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </section>

      <section id="info-session" className="mls-contact-booking" aria-labelledby="info-session-heading">
        <Reveal className="mls-contact-frame mls-contact-booking-grid">
          <div className="mls-contact-booking-copy">
            <CalendarDays size={28} strokeWidth={1.7} aria-hidden="true" />
            <h2 id="info-session-heading" className="mls-premium-heading mt-4">Book an information session.</h2>
            <p className="mls-premium-copy mt-4">Discuss your communication needs, preparation details and the best service option before making a request.</p>
            <a href={schedulerUrl} target="_blank" rel="noopener noreferrer" className="mls-premium-secondary mt-5">Open scheduler in a new tab <ArrowRight size={15} aria-hidden="true" /></a>
          </div>
          <div className="mls-contact-scheduler">
            {showScheduler ? <iframe
              src={schedulerUrl}
              style={{ border: 0, display: "block" }}
              width="100%" height="720" loading="lazy"
              title="Google Calendar Appointment Scheduling"
            /> : <div className="flex flex-col items-center justify-center gap-4 p-8 text-center"><CalendarDays size={44} aria-hidden="true"/><button type="button" className="mls-v2-primary" onClick={()=>setShowScheduler(true)}>Check availability <ArrowRight size={16} aria-hidden="true"/></button></div>}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
