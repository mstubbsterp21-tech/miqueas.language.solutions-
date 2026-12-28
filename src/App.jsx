import "./design/public-refinement.css";
import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import {
  Home, Services, ServiceDetail, SettingDetail, About, Blog, BlogPost, ResourceHub, Resources,
  ResourcesInterpreters, PoliciesLayout, PoliciesClients, PoliciesConsumers,
  PoliciesInterpreters, Contact, PrivacyPolicy, Terms, Accessibility, InterpreterCommunity,
  LocationService, NationwideVri, InterpreterNetworkApplication, Mentorship, MentorProfile, MentoringInterestPage
} from "./publicPages";
import { clientResourceNav, communityResourceNav } from "./content/resourceNavigation";
import { QuietSkeleton } from "./components/PortalEntryFrame";
import logo from "./logo.png";
import { FaInstagram, FaLinkedinIn, FaFacebookF } from "react-icons/fa";
import { ArrowRight, ChevronDown, Mail, MapPin, Menu, Moon, Phone, Sun, X } from "lucide-react";
import { MotionConfig } from "framer-motion";
import { publicMotionProfile, usePublicPageMotion } from "./lib/publicMotion";
import "./publicMotion.css";

const lightPalette = {
  burgundy: "#721100",
  gold: "#dd7d00",
  actionGold: "#a65300",
  brandText: "var(--mls-brand-ink)",
  goldText: "var(--mls-accent-ink)",
  charcoal: "#464747",
  white: "#ffffff",
  softGray: "#f5f5f5",
  border: "#d1c6bc",
  body: "#444444",
};

const darkPalette = {
  burgundy: "#721100",
  gold: "#dd7d00",
  actionGold: "#a65300",
  brandText: "var(--mls-brand-ink)",
  goldText: "var(--mls-accent-ink)",
  charcoal: "#f7f3ef",
  white: "#15100e",
  softGray: "#211714",
  border: "rgba(221, 125, 0, 0.24)",
  body: "#efe7df",
};

const getInitialTheme = () => {
  if (typeof window === "undefined") return "light";
  const savedTheme = window.localStorage.getItem("mls-theme");
  if (savedTheme === "dark" || savedTheme === "light") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const flridLogoUrl = "/FRID-Logo-wText-2.png";
const ridCredlyBadgeUrl = "https://images.credly.com/size/680x680/images/eec9e878-8dcd-48fe-b57e-7e4d55637755/image.png";
const ridCredlyBadgeLink = "https://www.credly.com/badges/a160083c-07d6-4c48-adb3-6ad7e0d7b8d5/wallet";

// Service and audience menus share the same navigation configuration on desktop and mobile.
const primaryNav = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  {
    path: "/services",
    label: "Services",
    children: [
      { path: "/services", label: "All Services", exact: true },
      { path: "/services/in-person-interpreting", label: "In-Person Interpreting" },
      { path: "/services/video-remote-interpreting", label: "Video Remote Interpreting (VRI)" },
      { path: "/services/english-asl-translation", label: "English to ASL Translation" },
      { path: "/services/asl-english-translation", label: "ASL to English Translation" },
    ],
  },
  {
    label: "Resources",
    path: "/resources",
    children: [
      { path: "/resources", label: "All Resources", exact: true },
      { label: "Clients", children: clientResourceNav },
      { label: "Deaf, DeafBlind & Hard of Hearing", children: communityResourceNav },
      {
        label: "Interpreters",
        children: [
          { path: "/interpreters", label: "Interpreter Resources", exact: true },
          { path: "/interpreters/practice-guide", label: "Interpreter Practice Guide" },
          { path: "/policies/interpreters", label: "Interpreter Policies" },
          { path: "/join-our-team", label: "Join Our Network" },
          { path: "/mentorship", label: "MLS Mentorship" },
        ],
      },
    ],
  },
  { path: "/blog", label: "MLS Insights" },
  { path: "/contact", label: "Contact" },
];

const currentNavPath = (pathname, path) => path === "/"
  ? pathname === "/"
  : pathname === path || pathname.startsWith(path.replace(/\/$/, "") + "/")
    || (path === "/services" && (pathname.startsWith("/settings/") || pathname.startsWith("/locations/")));

const navItemActive = (pathname, item) =>
  (item.path && (item.exact ? pathname === item.path : currentNavPath(pathname, item.path))) ||
  Boolean(item.children?.some((child) => navItemActive(pathname, child)));

const socialItems = [
  { href: "https://www.instagram.com/miqueas.language.solutions/", label: "Instagram", Icon: FaInstagram },
  { href: "https://www.facebook.com/profile.php?id=61573286078153", label: "Facebook", Icon: FaFacebookF },
  { href: "https://www.linkedin.com/company/miqueas-language-solutions/?viewAsMember=true", label: "LinkedIn", Icon: FaLinkedinIn },
];

const legalItems = [
  { path: "/policies/clients", label: "Client Policies" },
  { path: "/policies/consumers", label: "Consumer Access" },
  { path: "/policies/interpreters", label: "Interpreter Policies" },
  { path: "/privacy", label: "Privacy Policy" },
  { path: "/terms", label: "Terms & Conditions" },
  { path: "/accessibility", label: "Accessibility" },
];

const footerServiceItems = [
  { path: "/services/in-person-interpreting", label: "In-Person Interpreting" },
  { path: "/services/video-remote-interpreting", label: "Video Remote Interpreting" },
  { path: "/services/english-asl-translation", label: "English → ASL Translation" },
  { path: "/services/asl-english-translation", label: "ASL → English Translation" },
];

function NavigationDropdown({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const closeOutside = (event) => {
      if (!ref.current?.contains(event.target)) ref.current?.removeAttribute("open");
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);

  return (
    <details
      ref={ref}
      className="group relative"
      onToggle={(event) => {
        // Nested interpreter disclosures must never close their parent menu.
        if (event.target !== event.currentTarget) return;
        const menu = event.currentTarget;
        if (menu.open) {
          Array.from(menu.parentElement.children).forEach((sibling) => {
            if (sibling !== menu && sibling.matches("details[open]")) sibling.removeAttribute("open");
          });
        } else {
          menu.querySelectorAll("details[open]").forEach((child) => child.removeAttribute("open"));
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.removeAttribute("open");
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.removeAttribute("open");
          event.currentTarget.querySelector("summary").focus();
        }
      }}
      onClick={(event) => {
        if (event.target.closest("a")) event.currentTarget.removeAttribute("open");
      }}
    >
      {children}
    </details>
  );
}

function BrandLockup({ header = false }) {
  if (header) {
    return <span className="mls-v2-header-logo" aria-hidden="true"><img src={logo} alt="" /></span>;
  }

  return (
    <span className="mls-v2-brand-lockup">
      <span className="mls-v2-logo" aria-hidden="true"><img src={logo} alt="" /></span>
      <span className="mls-v2-brand-name">Miqueas<br />Language Solutions</span>
    </span>
  );
}

function NavigationItems({ items, pathname, onNavigate }) {
  return items.map((item) => item.children ? (
    <details key={item.label} className="mls-v2-nested-menu"
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.removeAttribute("open");
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
      <summary className="mls-v2-subnav-summary" data-active={navItemActive(pathname, item)}>
        {item.label}<ChevronDown size={15} aria-hidden="true" />
      </summary>
      <div className="mls-v2-nested-links">
        <NavigationItems items={item.children} pathname={pathname} onNavigate={onNavigate} />
      </div>
    </details>
  ) : item.externalPage ? (
    <a key={item.path} href={item.path} onClick={onNavigate}>{item.label}</a>
  ) : (
    <Link key={item.path} to={item.path} onClick={onNavigate}
      aria-current={navItemActive(pathname, item) ? "page" : undefined}>{item.label}</Link>
  ));
}

function HeaderActionButtons({ onNavigate, mobile = false }) {
  return (
    <div className={mobile ? "mls-v2-mobile-actions" : "mls-v2-action-stack"}>
      <Link to="/contact#request-form" className={`mls-v2-header-cta ${mobile ? "mls-v2-mobile-cta" : ""}`}
        onClick={onNavigate}>Request Services <ArrowRight size={17} aria-hidden="true" /></Link>
      <Link to="/login" className="mls-v2-header-login" onClick={onNavigate}>Login</Link>
    </div>
  );
}

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [reduceMotion, setReduceMotion] = useState(() => document.documentElement.dataset.a11yReduceMotion === "true");
  const palette = theme === "dark" ? darkPalette : lightPalette;
  const { pathname } = useLocation();
  const isPublic = !/^\/(login|portal|admin)(?:\/|$|\.)/.test(pathname);
  const mainRef = useRef(null);
  usePublicPageMotion(mainRef, pathname, reduceMotion || !isPublic);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("mls-theme", theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => setReduceMotion(root.dataset.a11yReduceMotion === "true");
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["data-a11y-reduce-motion"] });
    update();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const setDisclosures = () => document.querySelectorAll(".mls-footer-disclosure").forEach(el => { el.open = query.matches; });
    setDisclosures();
    query.addEventListener("change", setDisclosures);
    return () => query.removeEventListener("change", setDisclosures);
  }, []);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <div className={`mls-public-shell ${isPublic ? "mls-quiet-public overflow-x-clip" : "overflow-x-hidden"} theme-${theme} min-h-screen bg-white pb-24 text-slate-900 transition-colors duration-300 md:pb-0`}>
      <header className={`mls-v2-header sticky top-0 z-50 ${mobileOpen ? "mls-v2-header-open" : ""}`}>
        <div className="mls-v2-header-inner">
          <Link to="/contact#request-form" className="mls-mobile-book" onClick={() => setMobileOpen(false)}>Request<br />services</Link>
          <Link to="/" aria-label="Miqueas Language Solutions home" className="mls-v2-brand" onClick={() => setMobileOpen(false)}>
            <BrandLockup header />
          </Link>
          <nav aria-label="Main navigation" className="mls-v2-desktop-nav">
            {primaryNav.map((item) => item.children ? (
              <NavigationDropdown key={item.label}>
                <summary className="mls-v2-nav-link"
                  data-active={navItemActive(pathname, item)}>
                  {item.label}<ChevronDown size={14} aria-hidden="true" />
                </summary>
                <div className="mls-v2-dropdown">
                  <div className="mls-v2-dropdown-inner">
                    <NavigationItems items={item.children} pathname={pathname} />
                  </div>
                </div>
              </NavigationDropdown>
            ) : (
              <Link key={item.path} to={item.path}
                aria-current={currentNavPath(pathname, item.path) ? "page" : undefined}
                className="mls-v2-nav-link">{item.label}</Link>
            ))}
          </nav>
          <div className="mls-v2-header-actions">
            <HeaderActionButtons onNavigate={() => setMobileOpen(false)} />
            {/* Accessibility tools retain their existing control of the site theme. */}
            <button type="button" onClick={toggleTheme} hidden aria-label={`Accessibility: switch to ${theme === "dark" ? "light" : "dark"} mode`}>
              {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <button type="button" className="mls-v2-mobile-toggle" onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? "Close menu" : "Menu"} aria-expanded={mobileOpen} aria-controls="mls-mobile-navigation">
              {mobileOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
              <span>{mobileOpen ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav id="mls-mobile-navigation" aria-label="Mobile navigation" className="mls-v2-mobile-nav"
            onKeyDown={(event) => { if (event.key === "Escape") { setMobileOpen(false); document.querySelector('[aria-controls="mls-mobile-navigation"]')?.focus(); } }}>
            <div className="mls-v2-mobile-links">
              {primaryNav.map((item) => item.children ? (
                <details key={item.label}>
                  <summary className="mls-v2-mobile-link" data-active={navItemActive(pathname, item)}>{item.label}<ChevronDown size={17} aria-hidden="true" /></summary>
                  <div className="mls-v2-mobile-subnav">
                    <NavigationItems items={item.label === "Resources" ? [{path:"/resources",label:"All Resources"},{path:"/clients",label:"Clients"},{path:"/deaf-and-hard-of-hearing",label:"Deaf, DeafBlind & Hard of Hearing"},{path:"/interpreters",label:"Interpreters"},{path:"/clients/pricing-billing",label:"Pricing & Billing"}] : item.children} pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                  </div>
                </details>
              ) : (
                <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className="mls-v2-mobile-link" aria-current={currentNavPath(pathname, item.path) ? "page" : undefined}>{item.label}</Link>
              ))}
              <HeaderActionButtons mobile onNavigate={() => setMobileOpen(false)} />
            </div>
          </nav>
        )}
      </header>

      <main ref={mainRef} id="main-content" tabIndex={-1} data-mls-page={pathname} data-mls-motion-profile={publicMotionProfile(pathname)}>
        <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
        <React.Suspense fallback={<div className="mx-auto min-h-[55vh] max-w-6xl px-6 py-20"><QuietSkeleton label="Preparing page" rows={4} /></div>}>
        <Routes>
          <Route path="/" element={<Home palette={palette} />} />
          <Route path="/blog" element={<Blog palette={palette} />} />
          <Route path="/blog/:slug" element={<BlogPost palette={palette} />} />
          <Route path="/clients/*" element={<ResourceHub />} />
          <Route path="/interpreters" element={<ResourcesInterpreters palette={palette} />} />
          <Route path="/interpreters/practice-guide" element={<ResourcesInterpreters palette={palette} />} />
          <Route path="/deaf-and-hard-of-hearing/*" element={<ResourceHub />} />
          <Route path="/consumers" element={<Navigate to="/deaf-and-hard-of-hearing" replace />} />
          <Route path="/resources" element={<Resources palette={palette} />} />
          <Route path="/resources/clients" element={<Navigate to="/clients" replace />} />
          <Route path="/resources/interpreters" element={<Navigate to="/interpreters" replace />} />
          <Route path="/join-our-team" element={<InterpreterNetworkApplication palette={palette} />} />
          <Route path="/mentorship" element={<Mentorship palette={palette} />} />
          <Route path="/mentorship/mentor-profile" element={<MentorProfile />} />
          <Route path="/mentorship/interest-form" element={<MentoringInterestPage />} />
          <Route path="/mentee-interest" element={<Navigate to="/mentorship/interest-form" replace />} />
          <Route path="/mentor-profile" element={<Navigate to="/mentorship/mentor-profile" replace />} />
          <Route path="/settings/:settingId" element={<SettingDetail palette={palette} />} />
          <Route path="/services" element={<Services palette={palette} />} />
          <Route path="/services/:serviceId" element={<ServiceDetail palette={palette} />} />
          <Route path="/services/video-remote-interpreting-nationwide" element={<NationwideVri palette={palette} />} />
          <Route path="/locations/:locationId" element={<LocationService palette={palette} />} />
          <Route path="/about" element={<About palette={palette} />} />
          <Route path="/policies" element={<Navigate to="/policies/clients" replace />} />
          <Route path="/policies/clients" element={<PoliciesLayout palette={palette}><PoliciesClients palette={palette} /></PoliciesLayout>} />
          <Route path="/policies/consumers" element={<PoliciesConsumers palette={palette} />} />
          <Route path="/policies/interpreters" element={<PoliciesInterpreters palette={palette} />} />
          <Route path="/contact" element={<Contact palette={palette} />} />
          <Route path="/privacy" element={<PrivacyPolicy palette={palette} />} />
          <Route path="/terms" element={<Terms palette={palette} />} />
          <Route path="/accessibility" element={<Accessibility palette={palette} />} />
          <Route path="/interpreter-community" element={<InterpreterCommunity palette={palette} />} />
        </Routes>
        </React.Suspense>
        </MotionConfig>
      </main>

      <footer className={`mls-v2-footer ${pathname === "/" ? "mt-0" : ""}`}>
        <div className="mls-v2-footer-inner">
          <div className="mls-v2-footer-grid">
            <div className="mls-v2-footer-brand">
              <Link to="/" aria-label="Miqueas Language Solutions home"><BrandLockup /></Link>
              <p className="mt-5 text-base leading-7">Bridging Perspectives. Delivering Understanding.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {socialItems.map(({ href, label, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="mls-v2-social"><Icon size={17} aria-hidden="true" /></a>
                ))}
              </div>
            </div>
            <details className="mls-footer-disclosure">
              <summary>Services <ChevronDown size={16} aria-hidden="true" /></summary>
              <ul>{footerServiceItems.map((item) => <li key={item.path}><Link to={item.path}>{item.label}</Link></li>)}</ul>
            </details>
            <details className="mls-footer-disclosure">
              <summary>Explore MLS <ChevronDown size={16} aria-hidden="true" /></summary>
              <ul>
                <li><Link to="/about">About MLS</Link></li>
                <li><Link to="/clients">Client Resources</Link></li>
                <li><Link to="/deaf-and-hard-of-hearing">Deaf, DeafBlind & Hard of Hearing</Link></li>
                <li><Link to="/blog">Blog & Insights</Link></li>
                <li><Link to="/interpreters">Interpreter Resources</Link></li>
                <li><Link to="/mentorship">MLS Mentorship</Link></li>
                <li><Link to="/join-our-team">Join Our Network</Link></li>
                <li><Link to="/login">Login</Link></li>
              </ul>
            </details>
            <div className="mls-v2-footer-contact">
              <h2>Get in Touch</h2>
              <a href="tel:+13213798010" className="mls-v2-contact-link"><Phone size={16} aria-hidden="true" /> (321) 379-8010</a>
              <a href="mailto:m.stubbs@miqueaslanguagesolutions.com" className="mls-v2-contact-link"><Mail size={16} aria-hidden="true" /><span>m.stubbs@miqueaslanguagesolutions.com</span></a>
              <address className="mls-v2-contact-link not-italic py-2">
                <MapPin size={16} className="self-start mt-1" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">Mailing address</span>
                  <span className="block">10226 Curry Ford Rd, Suite 107 PMB 1006</span>
                  <span className="block">Orlando, FL 32825, United States</span>
                </span>
              </address>
              <Link to="/contact#info-session" className="mls-v2-contact-link">Book an information session <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-6 text-center md:text-left">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-[#dd7d00]">Professional Affiliations</h2>

              </div>
              <div className="flex flex-wrap items-center justify-center gap-4 md:justify-end">
                <a href={ridCredlyBadgeLink} target="_blank" rel="noreferrer" aria-label="RID Associate membership badge on Credly" className="flex h-16 w-16 items-center justify-center rounded-lg bg-white p-2 transition">
                  <img src={ridCredlyBadgeUrl} alt="RID Associate membership badge" className="max-h-full max-w-full object-contain" />
                </a>
                <a href="https://www.fridcentral.org/" target="_blank" rel="noreferrer" aria-label="Florida Registry of Interpreters for the Deaf website" className="flex h-16 w-36 items-center justify-center overflow-hidden rounded-lg bg-white p-2 transition">
                  <img src={flridLogoUrl} alt="Florida Registry of Interpreters for the Deaf logo" className="max-h-full max-w-full object-contain" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 border-t border-white/10 pt-5 text-center md:flex-row md:items-center md:justify-between md:text-left">
            <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-white/60 md:justify-start">
              {legalItems.map((item) => <Link key={item.path} to={item.path} className="transition hover:text-white">{item.label}</Link>)}
            </div>
            <div className="text-sm text-white/50">© {new Date().getFullYear()} Miqueas Language Solutions LLC. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
