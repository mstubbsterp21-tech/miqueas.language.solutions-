import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, RotateCcw } from "lucide-react";
import {
  getServiceFinderQuestions,
  getServiceFinderResult,
  serviceFinderRequestPath,
} from "../lib/serviceFinder";

export default function ServiceFinder() {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const headingRef = useRef(null);
  const disclosureRef = useRef(null);
  const interacted = useRef(false);
  const { hash } = useLocation();
  const questions = getServiceFinderQuestions(answers);
  const current = questions[step];
  const result = current ? null : getServiceFinderResult(answers);

  useEffect(() => {
    if (hash === "#service-finder" && disclosureRef.current) {
      disclosureRef.current.open = true;
    }
  }, [hash]);

  useEffect(() => {
    if (interacted.current) headingRef.current?.focus();
  }, [step]);

  const selectAnswer = (value) => {
    if (!current) return;
    interacted.current = true;
    setAnswers((previous) => {
      // Editing an earlier response clears only the answers that follow it.
      if (previous[current.id] === value) return previous;
      const prior = Object.fromEntries(
        questions.slice(0, step).map(({ id }) => [id, previous[id]])
      );
      return { ...prior, [current.id]: value };
    });
    setStep(step + 1);
  };

  const reset = () => {
    interacted.current = true;
    setAnswers({});
    setStep(0);
  };

  const goBack = () => {
    interacted.current = true;
    setStep((previous) => Math.max(0, previous - 1));
  };

  return (
    <details id="service-finder" className="mls-finder" ref={disclosureRef}>
      <summary className="mls-finder-summary">
        <span className="mls-finder-summary-copy">
          <span className="mls-finder-summary-title">MLS Service Finder</span>
          <span className="mls-finder-summary-subtitle">Not sure which service you need? Find your match.</span>
        </span>
        <span className="mls-finder-summary-action">
          <span className="mls-finder-open-label">Find my service</span>
          <span className="mls-finder-close-label">Close</span>
          <ChevronDown size={18} aria-hidden="true" />
        </span>
      </summary>

      <div className="mls-finder-body">
        <div className="mls-finder-content">
          {current ? (
            <div key={current.id}>
              <p className="mls-finder-step">
                {step === 0 ? "Quick match" : `Question ${step + 1}`}
              </p>
              <h3 tabIndex={-1} ref={headingRef} className="mls-finder-heading">
                {current.title}
              </h3>
              {current.help && <p className="mls-finder-help">{current.help}</p>}
              <fieldset className="mls-finder-options" data-layout={["goal", "venue", "setting"].includes(current.id) ? "grid" : "list"}>
                <legend className="sr-only">{current.title}</legend>
                {current.options.map(([value, label, description]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => selectAnswer(value)}
                    className="mls-finder-choice"
                    aria-pressed={answers[current.id] === value}
                  >
                    <span className="mls-finder-choice-copy">
                      <span className="mls-finder-choice-title">{label}</span>
                      {description && <span className="mls-finder-choice-description">{description}</span>}
                    </span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                ))}
              </fieldset>
            </div>
          ) : (
            <div>
              <p className="mls-finder-step mls-finder-result-label">
                <CheckCircle2 size={18} aria-hidden="true" />
                {result.review ? "Personalized assistance" : "Your recommended service"}
              </p>
              <h3 ref={headingRef} tabIndex={-1} className="mls-finder-heading">
                {result.title}
              </h3>
              <p className="mls-finder-result-reason">{result.reason}</p>
              {result.note && <p className="mls-finder-help">{result.note}</p>}
              <div className="mls-finder-result-actions">
                <Link to={serviceFinderRequestPath(result)} className="mls-v2-primary">
                  {result.review ? "Ask MLS for guidance" : "Request this service"} <ArrowRight size={17} aria-hidden="true" />
                </Link>
                {result.id && (
                  <Link to={`/services/${result.id}`} className="mls-v2-secondary">
                    View service details <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
              <p className="mls-finder-note">
                This is preliminary guidance, not a booking or quote. MLS will confirm the appropriate service with the people receiving it.
              </p>
            </div>
          )}

          <div className="mls-finder-controls">
            {step > 0 ? (
              <>
                <button type="button" onClick={goBack} className="mls-finder-back">
                  <ArrowLeft size={16} aria-hidden="true" /> Back
                </button>
                <button type="button" onClick={reset} className="mls-finder-reset">
                  <RotateCcw size={15} aria-hidden="true" /> Start over
                </button>
              </>
            ) : (
              <span className="mls-finder-note">No account or personal information required.</span>
            )}
          </div>
        </div>
      </div>
    </details>
  );
}
