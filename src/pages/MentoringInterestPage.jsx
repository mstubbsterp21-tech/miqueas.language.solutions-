import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import StructuredMentoringInterest from "../components/StructuredMentoringInterest";
import "./Mentorship.css";

const programs = { growth: "MLS Growth", elevate: "MLS Elevate" };
const tiers = ["access", "standard", "sustainer"];
const payments = ["regular", "full", "installments", "session"];

export default function MentoringInterestPage() {
  const [params] = useSearchParams();
  const programParam = params.get("program");
  const tierParam = params.get("tier");
  const paymentParam = params.get("payment");
  const [program, setProgram] = useState(() => programParam === "growth" || programParam === "elevate" ? programs[programParam] : "");
  const [tier, setTier] = useState(() => tiers.includes(tierParam) ? tiers.indexOf(tierParam) : 1);
  const [payment, setPayment] = useState(() => payments.includes(paymentParam) ? paymentParam : "regular");
  return (
    <div className="mls-public-site mls-editorial-page mls-mentorship-page mlsm-page mlsm-application-page">
      <div className="mls-mentorship-frame mlsm-application-shell">
        <Link to="/mentorship#programs" className="mls-premium-secondary mlsm-application-back"><ArrowLeft size={17} aria-hidden="true" /> Back to mentoring programs</Link>
        <StructuredMentoringInterest program={program} setProgram={setProgram} tier={tier} setTier={setTier} payment={payment} setPayment={setPayment} />
      </div>
    </div>
  );
}
