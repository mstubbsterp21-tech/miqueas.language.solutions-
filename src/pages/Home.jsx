import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight, CalendarCheck2, ChevronLeft,
  ChevronRight, ClipboardList, FileText, FileVideo, Globe, MapPin, Pause, Play, Send,
  MessageCircle, TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatBlogDate, getBlogPostImage, getFeaturedBlogPost } from "../content/blogPostsLive";
import MlsSitePhoto from "../components/MlsSitePhoto";
import mentoringMeeting from "../assets/mentoring-virtual-meeting.webp";

const services = [
  { title: "In-Person Interpreting", path: "/services/in-person-interpreting", image: "in-person", copy: "Give everyone direct access to the conversation at appointments, meetings and events." },
  { title: "Video Remote Interpreting", path: "/services/video-remote-interpreting", image: "vri", copy: "Connect with an interpreter when remote access fits the conversation." },
  { title: "English to ASL Translation", path: "/services/english-asl-translation", image: "english-asl", copy: "Make your recorded English content accessible in American Sign Language." },
  { title: "ASL to English Translation", path: "/services/asl-english-translation", image: "asl-english", copy: "Make ASL video content available through English translation, transcripts and captions." },
];

const sectors = [
  { id: "medical", label: "Healthcare", description: "Make medical conversations accessible, from check-in to follow-up." },
  { id: "educational", label: "Education", description: "Support students' full participation in learning." },
  { id: "business", label: "Workplace", description: "Include everyone in interviews, meetings and training." },
  { id: "community", label: "Community", description: "Make everyday programs, events and services accessible." },
];

const testimonials = [
    {
      quote:
        "I had the pleasure of working with this interpreter during my web development courses. His clarity and professionalism were unmatched. Unlike many interpreters I’ve encountered, he ensured I fully understood everything and clarified when needed. I even told my agency I want him every time! If you need an interpreter who is clear, reliable, and respectful, he is the one.",
      role: "Deaf Consumer – Web Development Education",
    },
    {
      quote:
        "Micah is very involved in the interpreting field and Deaf community. He consistently makes every effort to adapt to the needs of his Deaf consumers, appropriately anticipates my needs, and follows through.",
      role: "Deaf Consumer",
    },
    {
      quote:
        "Micah is a highly intelligent, motivated, and skilled interpreter. He is respectful, professional, and actively seeks ways to continue learning and growing. You will have no regrets in hiring Micah Stubbs.",
      role: "Interpreter Mentor",
    },
    {
      quote:
        "Micah is professional and competent. He works well as part of an interpreting team, communicates well about consumer needs, and demonstrates humility by continuing to learn without going beyond the scope of his skills and experience.",
      role: "Interpreter Colleague",
    },
  ];


export default function Home() {
  const reduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start 25%", "end start"],
  });
  const heroScale = useTransform(heroProgress, [0, 1], [1.045, 1.14]);
  const heroY = useTransform(heroProgress, [0, 1], ["0%", "6%"]);
  
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [testimonialDirection, setTestimonialDirection] = useState("forward");
  const [rotationEnabled, setRotationEnabled] = useState(true);
  const [quoteHovered, setQuoteHovered] = useState(false);
  const [quoteFocused, setQuoteFocused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [siteReducedMotion, setSiteReducedMotion] = useState(false);
  const quoteRef = useRef(null);
  const quoteInView = useInView(quoteRef, { amount: 0.25 });
  const motionDisabled = reduceMotion || siteReducedMotion;
  const shouldRotate = rotationEnabled && !motionDisabled && quoteInView && pageVisible && !quoteHovered && !quoteFocused;

  useEffect(() => {
    const syncPreferences = () => {
      setSiteReducedMotion(document.documentElement.dataset.a11yReduceMotion === "true");
      setPageVisible(!document.hidden);
    };
    syncPreferences();
    const observer = new MutationObserver(syncPreferences);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-a11y-reduce-motion"] });
    document.addEventListener("visibilitychange", syncPreferences);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPreferences);
    };
  }, []);

  useEffect(() => {
    if (!shouldRotate) return;
    // Give longer testimonials proportionately more reading time.
    const words = testimonials[activeTestimonial].quote.split(/\s+/).length;
    const interval = Math.max(12000, Math.ceil(words / 220 * 60000));
    const timer = window.setTimeout(() => {
      setTestimonialDirection("forward");
      setActiveTestimonial((index) => (index + 1) % testimonials.length);
    }, interval);
    return () => window.clearTimeout(timer);
  }, [activeTestimonial, shouldRotate]);

  const featuredArticle = getFeaturedBlogPost();
  const featuredImage = getBlogPostImage(featuredArticle);
  const previous = () => {
    setTestimonialDirection("backward");
    setActiveTestimonial((index) => (index + testimonials.length - 1) % testimonials.length);
  };
  const next = () => {
    setTestimonialDirection("forward");
    setActiveTestimonial((index) => (index + 1) % testimonials.length);
  };
  const heroMotion = motionDisabled ? undefined : { initial: { y: 8 }, animate: { y: 0 }, transition: { duration: 0.45, ease: [0.2, 0.7, 0.3, 1] } };

  return (
    <div className="mls-v2-home">
      <section ref={heroRef} className="mls-v2-hero" aria-labelledby="mls-home-heading">
        <div className="mls-v2-hero-media">
          <motion.div
            className="mls-v2-hero-photo-motion"
            style={{
              scale: motionDisabled ? 1 : heroScale,
              y: motionDisabled ? "0%" : heroY,
              filter: "none",
            }}
          >
            <MlsSitePhoto name="home-hero" alt="Participants communicating during a professional meeting with ASL interpreting" priority className="mls-v2-hero-image" />
          </motion.div>
        </div>
        <div className="mls-v2-hero-scrim" aria-hidden="true" />
        <div className="mls-v2-frame mls-v2-hero-grid">
          <motion.div className="mls-v2-hero-copy" {...heroMotion}>
            <p className="mls-v2-kicker">ASL / English interpreting & translation</p>
            <h1 id="mls-home-heading">Communication <em>that connects us.</em></h1>
            <p className="mls-v2-hero-intro">Professional interpreting and translation that put Deaf and hard-of-hearing people, organizations and communities at the center.</p>
            <div className="mls-v2-hero-buttons">
              <Link to="/contact#request-form" className="mls-v2-primary">Request Services <ArrowRight size={19} aria-hidden="true" /></Link>
              <Link to="/services" className="mls-v2-secondary">Explore Services <ArrowRight size={17} aria-hidden="true" /></Link>
              
            </div>
            <div className="mls-v2-coverage" aria-label="Service coverage">
              <span><MapPin size={17} aria-hidden="true" /> In-person in Florida</span>
              <span><Globe size={17} aria-hidden="true" /> Remote nationwide</span>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mls-v2-section" aria-labelledby="mls-services-heading">
        <div className="mls-v2-frame">
          <div className="mls-v2-section-head">
            <div><h2 id="mls-services-heading">Access for every conversation.</h2><p className="mls-visual-intro">Choose the service that fits how your audience communicates.</p></div>
            <Link to="/services" className="mls-v2-secondary">View all services <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <ul className="mls-home-editorial-grid">
            {services.map(({ title, path, image, copy }) => (
              <li key={title}><Link to={path} className="mls-editorial-tile">
                <div className="mls-editorial-tile-image"><img src={`/service-stories/${image}.webp`} alt="" width="1500" height="1000" loading="lazy" decoding="async" /></div>
                <div className="mls-editorial-tile-body"><h3>{title}</h3><p>{copy}</p>
                <span className="mls-editorial-tile-link">Explore service <ArrowRight size={17} aria-hidden="true" /></span></div>
              </Link></li>
            ))}
          </ul>
          <div className="mls-v2-finder">
            <p>Not sure what kind of service you need?</p>
            <Link to="/services#service-finder" className="mls-v2-secondary">Find the right service <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="mls-v2-settings mls-v2-section" aria-labelledby="mls-sectors-heading">
        <div aria-hidden="true" className="mls-v2-bridge"><img src="/bridge.png" alt="" loading="lazy" decoding="async" /></div>
        <div className="mls-v2-frame mls-v2-settings-content">
          <div className="mls-v2-settings-heading">
            
            <h2 id="mls-sectors-heading">Access in every setting.</h2>
            <p>We match interpreting services to the people and the situation, not just the assignment.</p>
          </div>
          <ul className="mls-home-settings-grid">
            {sectors.map(({ id, label, description }) => (
              <li key={id}><Link to={"/settings/" + id} className="mls-setting-editorial">
                <div className="mls-setting-editorial-photo"><img src={`/service-stories/${id}.webp`} alt="" width="1500" height="1000" loading="lazy" decoding="async" /></div>
                <div className="mls-setting-editorial-copy"><h3>{label}</h3><p>{description}</p></div><ArrowRight size={20} aria-hidden="true" />
              </Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mls-v2-section" aria-labelledby="mls-process-heading">
        <div className="mls-v2-frame">
          <div className="mls-v2-centered-heading">
            <h2 id="mls-process-heading">Getting started is simple.</h2>
            <p>Tell us what you need. We will help you work out the details.</p>
          </div>
          <ol className="mls-v2-process">
            {[
              { icon: Send, title: "Request", copy: "Share your date, setting and communication needs." },
              { icon: ClipboardList, title: "Review", copy: "MLS assesses assignment fit, preparation and availability." },
              { icon: CalendarCheck2, title: "Confirm", copy: "Receive your quote and next steps." },
            ].map(({ icon: Icon, title, copy }) => (
              <li key={title}><span className="mls-v2-process-icon"><Icon size={26} strokeWidth={1.65} aria-hidden="true" /></span><h3>{title}</h3><p>{copy}</p></li>
            ))}
          </ol>
          <div className="mls-v2-center-action"><Link to="/contact#request-form" className="mls-v2-primary">Start a Request <ArrowRight size={18} aria-hidden="true" /></Link></div>
        </div>
      </section>

      <section className="mls-v2-testimonials mls-v2-section" aria-labelledby="mls-reference-heading">
        <div className="mls-v2-frame mls-v2-quote-grid">
          <div className="mls-v2-quote-intro">
            
            <h2 id="mls-reference-heading">People are at the heart of our work.</h2>
            <p>Feedback on the interpreting work of MLS founder Micah Stubbs.</p>
            <Link to="/about" className="mls-v2-secondary">Get to know MLS <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div
            ref={quoteRef}
            className="mls-v2-quote-box"
            role="region"
            aria-roledescription="carousel"
            aria-label="Testimonials"
            onPointerEnter={(event) => { if (event.pointerType === "mouse") setQuoteHovered(true); }}
            onPointerLeave={() => setQuoteHovered(false)}
            onFocusCapture={() => setQuoteFocused(true)}
            onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setQuoteFocused(false); }}
          >
            <span aria-hidden="true" className="mls-v2-quote-mark">“</span>
            <div className="mls-v2-quote-body" data-direction={testimonialDirection} aria-live={shouldRotate ? "off" : "polite"} aria-atomic="true">
              {testimonials.map(({ quote, role }, index) => (
                <figure key={role} className="mls-v2-quote-slide" data-active={index === activeTestimonial} aria-hidden={index !== activeTestimonial}>
                  <blockquote>{quote}</blockquote>
                  <figcaption>{role}</figcaption>
                </figure>
              ))}
            </div>
            <div className="mls-v2-quote-controls">
              <span aria-label={`Testimonial ${activeTestimonial + 1} of ${testimonials.length}`}>{activeTestimonial + 1} / {testimonials.length}</span>
              <div>
                {!motionDisabled && (
                  <button type="button" onClick={() => setRotationEnabled((enabled) => !enabled)}
                    aria-label={rotationEnabled ? "Pause automatic testimonials" : "Play automatic testimonials"}
                    title={rotationEnabled ? "Pause automatic testimonials" : "Play automatic testimonials"}>
                    {rotationEnabled ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
                  </button>
                )}
                <button type="button" onClick={previous} aria-label="Previous testimonial"><ChevronLeft size={20} aria-hidden="true" /></button>
                <button type="button" onClick={next} aria-label="Next testimonial"><ChevronRight size={20} aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mls-v2-section mls-v2-mentorship" aria-labelledby="mls-home-mentorship-heading">
        <div className="mls-v2-frame mls-v2-mentorship-grid">
          <div className="mls-v2-mentorship-copy">
            <p className="mls-v2-kicker">MLS Mentorship</p>
            <h2 id="mls-home-mentorship-heading">Invest in your growth as an interpreter.</h2>
            <p className="mls-v2-mentorship-intro">Personalized mentoring for aspiring and practicing ASL/English interpreters. Strengthen your skills, build professional confidence and develop a sustainable career.</p>
            <ul className="mls-v2-mentorship-list">
              <li><MessageCircle size={22} strokeWidth={1.7} aria-hidden="true" /><span>Individual mentoring and business guidance</span></li>
              <li><FileVideo size={22} strokeWidth={1.7} aria-hidden="true" /><span>Recorded performance analysis</span></li>
              <li><TrendingUp size={22} strokeWidth={1.7} aria-hidden="true" /><span>12-week MLS Growth and MLS Elevate programs</span></li>
            </ul>
            <Link to="/mentorship" className="mls-v2-primary">Explore MLS Mentorship <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className="mls-v2-mentorship-media">
            <img src={mentoringMeeting} alt="Illustration of a mentor guiding a mentee during a virtual meeting" width={1200} height={900} loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

      {featuredArticle && (
        <section className="mls-v2-section" aria-labelledby="mls-article-heading">
          <div className="mls-v2-frame">
            <div className="mls-v2-section-head">
              <h2 id="mls-article-heading">Insights from MLS</h2>
              <Link to="/blog" className="mls-v2-secondary">Explore MLS Insights <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
            <article className="mls-v2-article">
              <Link to={`/blog/${featuredArticle.slug}`} aria-label={`Read ${featuredArticle.title}`} className="mls-v2-article-media">
                {featuredImage ? <img src={featuredImage.src} alt={featuredImage.alt} loading="lazy" decoding="async" /> : <FileText size={42} aria-hidden="true" />}
              </Link>
              <div>
                <p className="mls-v2-article-meta">{featuredArticle.category} · {formatBlogDate(featuredArticle.publishDate)}</p>
                <h3>{featuredArticle.title}</h3>
                <p>{featuredArticle.excerpt}</p>
                <Link to={`/blog/${featuredArticle.slug}`} className="mls-v2-secondary">Read article <ArrowRight size={17} aria-hidden="true" /></Link>
              </div>
            </article>
          </div>
        </section>
      )}

      <section className="mls-v2-final" aria-labelledby="mls-final-cta-heading">
        <div className="mls-v2-frame mls-v2-final-inner">
          <div>
            <h2 id="mls-final-cta-heading">Let's make access happen.</h2>
            <p>Start a request or speak with MLS about your communication needs.</p>
          </div>
          <div className="mls-v2-final-actions">
            <Link to="/contact#request-form" className="mls-v2-primary">Request Services <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link to="/contact#info-session" className="mls-v2-secondary">Book an information session <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
