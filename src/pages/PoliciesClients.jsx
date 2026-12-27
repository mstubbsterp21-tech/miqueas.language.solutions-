import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, CheckCircle2, ClipboardList, FileText, ShieldCheck } from "lucide-react";
import { clientPolicyFacts, cancellationTerms, bookingSteps, clientPolicySections, clientPolicyDisclaimer } from "../content/clientPolicies.js";

export default function PoliciesClients({ palette }) {
  const textLink = "inline-flex items-center gap-2 font-semibold underline underline-offset-4";
  return (
    <article className="min-w-0 space-y-8 md:space-y-10" data-testid="client-policies">
      <header className="space-y-3">
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl" style={{ color: palette.charcoal }}>Before you book.</h2>
        <p className="max-w-3xl text-base leading-7 md:text-lg" style={{ color: palette.body }}>
          Know what to expect when arranging interpreting or translation with MLS, from confirming your request to paying your invoice.
        </p>
        <Link to="/clients/pricing-billing" className={textLink} style={{ color: palette.brandText }}>Explore rates & estimate your budget <ArrowRight size={17} aria-hidden="true" /></Link>
      </header>

      <dl className="grid gap-0 overflow-hidden rounded-2xl border divide-y md:grid-cols-3 md:divide-x md:divide-y-0" style={{ borderColor: palette.border, background: palette.softGray }}>
        {clientPolicyFacts.map(fact => (
          <div key={fact.label} className="flex flex-col px-5 py-5 md:p-6">
            <dt className="order-2 mt-2 text-sm leading-6" style={{ color: palette.body }}>{fact.label}</dt>
            <dd className="order-1 text-3xl font-bold tracking-tight" style={{ color: palette.brandText }}>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <nav aria-label="Client policy sections" className="flex flex-wrap gap-x-5 gap-y-3 border-b pb-5 text-sm font-semibold" style={{ borderColor: palette.border, color: palette.brandText }}>
        <a className="underline underline-offset-4" href="#booking">Booking</a>
        {clientPolicySections.map(s => <a key={s.id} className="underline underline-offset-4" href={"#" + s.id}>{s.title}</a>)}
      </nav>

      <section id="booking" className="scroll-mt-32 space-y-5">
        <h3 data-mls-motion-heading className="text-2xl font-bold tracking-tight" style={{ color: palette.charcoal }}>How a booking works</h3>
        <ol className="grid gap-5 md:grid-cols-3">
          {bookingSteps.map((step, index) => {
            const Icon = [ClipboardList, FileText, CalendarCheck][index];
            return <li key={step.title} className="min-w-0 border-t-2 pt-4" style={{ borderColor: palette.gold }}>
              <Icon size={27} strokeWidth={1.7} aria-hidden="true" style={{ color: palette.brandText }} />
              <h4 className="mt-3 font-bold" style={{ color: palette.charcoal }}>{step.title}</h4>
              <p className="mt-2 text-sm leading-7" style={{ color: palette.body }}>{step.text}</p>
            </li>;
          })}
        </ol>
      </section>

      {clientPolicySections.map(section => (
        <section key={section.id} id={section.id} className="scroll-mt-32 border-t pt-6 md:pt-8" style={{ borderColor: palette.border }}>
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] md:gap-8">
            <h3 data-mls-motion-heading className="text-2xl font-bold tracking-tight" style={{ color: palette.charcoal }}>{section.title}</h3>
            <div className="space-y-4 text-sm leading-7 md:text-base" style={{ color: palette.body }}>
              {section.id === "changes" && <dl aria-label="Standard cancellation fees" className="space-y-4 rounded-2xl border p-4 md:p-5" style={{ borderColor: palette.border, background: palette.softGray }}>
                {cancellationTerms.map(term => <div key={term.notice}>
                  <div className="flex items-baseline justify-between gap-3"><dt>{term.notice}</dt><dd className="text-xl font-bold" style={{ color: palette.brandText }}>{term.fee}%</dd></div>
                  <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: palette.border }}><div data-mls-motion-meter className="h-full rounded-full" style={{ width: term.fee + "%", background: palette.burgundy }} /></div>
                </div>)}
              </dl>}
              {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
              {section.id === "payment" && <Link to="/clients/pricing-billing" className={textLink} style={{ color: palette.brandText }}>View pricing & billing <ArrowRight size={16} aria-hidden="true" /></Link>}
              {section.id === "preparation" && <Link to="/clients/booking-guide" className={textLink} style={{ color: palette.brandText }}>Booking & preparation guide <ArrowRight size={16} aria-hidden="true" /></Link>}
              {section.id === "privacy" && <Link to="/policies/consumers" className={textLink} style={{ color: palette.brandText }}>Consumer access & feedback <ArrowRight size={16} aria-hidden="true" /></Link>}
            </div>
          </div>
        </section>
      ))}

      <aside className="flex items-start gap-3 rounded-xl border p-4 text-sm leading-6 md:p-5" style={{ borderColor: palette.border, color: palette.body }}>
        <ShieldCheck size={22} className="mt-0.5 shrink-0" aria-hidden="true" style={{ color: palette.brandText }} />
        <p>{clientPolicyDisclaimer}</p>
      </aside>
      <section className="mls-dark-panel flex flex-col items-start justify-between gap-5 rounded-2xl p-6 text-white md:flex-row md:items-center md:p-8" style={{ background: palette.burgundy }}>
        <div><h3 className="text-2xl font-bold">Ready to request services?</h3><p className="mt-2 text-sm leading-6 text-white/85">Tell us what you need and we’ll take it from there.</p></div>
        <Link to="/contact#request-form" className="inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white" style={{ background: palette.actionGold }}><CheckCircle2 size={18} aria-hidden="true" /> Request Services</Link>
      </section>
    </article>
  );
}
