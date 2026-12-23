import React, { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import SettingDetail from "./pages/SettingDetail";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import ResourcesClients from "./pages/ResourcesClients";
import ResourcesInterpreters from "./pages/ResourcesInterpreters";
import DeafHardOfHearing from "./pages/DeafHardOfHearing";
import PoliciesLayout from "./pages/PoliciesLayout";
import PoliciesClients from "./pages/PoliciesClients";
import PoliciesConsumers from "./pages/PoliciesConsumers";
import PoliciesInterpreters from "./pages/PoliciesInterpreters";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import Accessibility from "./pages/Accessibility";
import InterpreterCommunity from "./pages/InterpreterCommunity";
import LocationService, { NationwideVri } from "./pages/LocationService";
import InterpreterNetworkApplication from "./pages/InterpreterNetworkApplication";
import Mentorship from "./pages/Mentorship";
import MentorProfile from "./pages/MentorProfile";
import Login from "./pages/Login";
import InterpreterPortal from "./pages/InterpreterPortal";
import AdminInterpreters from "./pages/AdminInterpreters";
import AdminInterpreterProfile from "./pages/AdminInterpreterProfile";
import AuthStatus from "./components/AuthStatus";
import PortalSetupNotice from "./components/PortalSetupNotice";
import RequirePortalAuth from "./components/RequirePortalAuth";
import { isClerkConfigured } from "./lib/env";
import logo from "./logo.png";
import { FaInstagram, FaLinkedinIn, FaFacebookF } from "react-icons/fa";
import { ArrowRight, ChevronDown, Mail, MapPin, Menu, Moon, Phone, Sun, X } from "lucide-react";
import { MotionConfig } from "framer-motion";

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

// Each audience has one navigation home. Service details live on Services.
const primaryNav = [
  { path: "/", label: "Home" },
  { path: "/about", label: "About" },
  { path: "/services", label: "Services" },
  {
    label: "Resources",
    children: [
      { path: "/clients", label: "For Clients" },
      { path: "/deaf-and-hard-of-hearing", label: "Deaf & Hard of Hearing" },
      { path: "/blog", label: "Blog & Insights" },
    ],
  },
  {
    label: "For Interpreters",
    children: [
      { path: "/join-our-team", label: "Join Our Network" },
      { path: "/interpreters", label: "Interpreter Resources" },
      { path: "/mentorship", label: "Mentorship Program" },
    ],
    login: true,
  },
  { path: "/contact", label: "Contact" },
];

const currentNavPath = (pathname, path) => path === "/"
  ? pathname === "/"
  : pathname === path || pathname.startsWith(path.replace(/\/$/, "") + "/")
    || (path === "/services" && (pathname.startsWith("/settings/") || pathname.startsWith("/locations/")));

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
        if (event.currentTarget.open) {
          event.currentTarget.parentElement.querySelectorAll("details[open]").forEach((menu) => {
            if (menu !== event.currentTarget) menu.removeAttribute("open");
          });
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.removeAttribute("open");
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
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

function BrandLockup() {
  return (
    <span className="mls-v2-brand-lockup">
      <span className="mls-v2-logo"><img src={logo} alt="" /></span>
      <span className="mls-v2-brand-name">Miqueas<br />Language Solutions</span>
    </span>
  );
}

function InterpreterLoginButton({ palette }) {
  if (isClerkConfigured) {
    return <AuthStatus palette={palette} />;
  }

  return (
    <Link to="/login" className="whitespace-nowrap rounded-2xl px-4 py-2.5 text-sm font-semibold leading-tight text-white transition hover:-translate-y-0.5" style={{ backgroundColor: lightPalette.burgundy }}>
      Interpreter Login
    </Link>
  );
}

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);
  const [reduceMotion, setReduceMotion] = useState(() => document.documentElement.dataset.a11yReduceMotion === "true");
  const palette = theme === "dark" ? darkPalette : lightPalette;
  const { pathname } = useLocation();
  const isPublic = !/^\/(login|portal|admin)(?:\/|$|\.)/.test(pathname);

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

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  };

  return (
    <div className={`mls-public-shell ${isPublic ? "mls-quiet-public overflow-x-clip" : "overflow-x-hidden"} theme-${theme} min-h-screen bg-white pb-24 text-slate-900 transition-colors duration-300 md:pb-0`}>
      <header className={`mls-v2-header sticky top-0 z-50 ${mobileOpen ? "mls-v2-header-open" : ""}`}>
        <div className="mls-v2-header-inner">
          <Link to="/" aria-label="Miqueas Language Solutions home" className="mls-v2-brand" onClick={() => setMobileOpen(false)}>
            <BrandLockup />
          </Link>
          <nav aria-label="Main navigation" className="mls-v2-desktop-nav">
            {primaryNav.map((item) => item.children ? (
              <NavigationDropdown key={item.label}>
                <summary className="mls-v2-nav-link"
                  data-active={item.children.some((child) => currentNavPath(pathname, child.path)) || (item.login && pathname.startsWith("/portal"))}>
                  {item.label}<ChevronDown size={14} aria-hidden="true" />
                </summary>
                <div className="mls-v2-dropdown">
                  <div className="mls-v2-dropdown-inner">
                    {item.children.map((child) => child.externalPage
                      ? <a key={child.path} href={child.path}>{child.label}</a>
                      : <Link key={child.path} to={child.path} aria-current={currentNavPath(pathname, child.path) ? "page" : undefined}>{child.label}</Link>
                    )}
                    {item.login && <div className="mls-v2-nav-login"><InterpreterLoginButton palette={palette} /></div>}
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
            <Link to="/contact#request-form" className="mls-v2-header-cta" onClick={() => setMobileOpen(false)}>Request Services <ArrowRight size={17} aria-hidden="true" /></Link>
            {/* Accessibility tools retain their existing control of the site theme. */}
            <button type="button" onClick={toggleTheme} hidden aria-label={`Accessibility: switch to ${theme === "dark" ? "light" : "dark"} mode`}>
              {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
            <button type="button" className="mls-v2-mobile-toggle" onClick={() => setMobileOpen((open) => !open)}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="mls-mobile-navigation">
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
                  <summary className="mls-v2-mobile-link">{item.label}<ChevronDown size={17} aria-hidden="true" /></summary>
                  <div className="mls-v2-mobile-subnav">
                    {item.children.map((child) => child.externalPage
                      ? <a key={child.path} href={child.path}>{child.label}</a>
                      : <Link key={child.path} to={child.path} onClick={() => setMobileOpen(false)} aria-current={currentNavPath(pathname, child.path) ? "page" : undefined}>{child.label}</Link>
                    )}
                    {item.login && <Link to="/login" onClick={() => setMobileOpen(false)}>Portal Login</Link>}
                  </div>
                </details>
              ) : (
                <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)} className="mls-v2-mobile-link" aria-current={currentNavPath(pathname, item.path) ? "page" : undefined}>{item.label}</Link>
              ))}
              <Link to="/contact#request-form" className="mls-v2-header-cta mls-v2-mobile-cta" onClick={() => setMobileOpen(false)}>Request Services <ArrowRight size={17} aria-hidden="true" /></Link>
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} data-mls-page={pathname}>
        <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
        <Routes>
          <Route path="/" element={<Home palette={palette} />} />
          <Route path="/blog" element={<Blog palette={palette} />} />
          <Route path="/blog/:slug" element={<BlogPost palette={palette} />} />
          <Route path="/clients" element={<ResourcesClients palette={palette} />} />
          <Route path="/interpreters" element={<ResourcesInterpreters palette={palette} />} />
          <Route path="/deaf-and-hard-of-hearing" element={<DeafHardOfHearing palette={palette} />} />
          <Route path="/consumers" element={<Navigate to="/deaf-and-hard-of-hearing" replace />} />
          <Route path="/resources" element={<Navigate to="/clients" replace />} />
          <Route path="/resources/clients" element={<Navigate to="/clients" replace />} />
          <Route path="/resources/interpreters" element={<Navigate to="/interpreters" replace />} />
          <Route path="/join-our-team" element={<InterpreterNetworkApplication palette={palette} />} />
          <Route path="/mentorship" element={<Mentorship palette={palette} />} />
          <Route path="/mentorship/mentor-profile" element={<MentorProfile />} />
          <Route path="/mentee-interest" element={<Navigate to="/mentorship#interest-form" replace />} />
          <Route path="/mentor-profile" element={<Navigate to="/mentorship/mentor-profile" replace />} />
          <Route path="/login/*" element={<Login palette={palette} />} />
          <Route path="/login.html" element={<Navigate to="/login" replace />} />
          <Route path="/portal" element={isClerkConfigured ? <RequirePortalAuth><InterpreterPortal palette={palette} /></RequirePortalAuth> : <PortalSetupNotice palette={palette} />} />
          <Route path="/admin/interpreters" element={isClerkConfigured ? <RequirePortalAuth><AdminInterpreters palette={palette} /></RequirePortalAuth> : <PortalSetupNotice palette={palette} />} />
          <Route path="/admin/interpreters/:interpreterId" element={isClerkConfigured ? <RequirePortalAuth><AdminInterpreterProfile palette={palette} /></RequirePortalAuth> : <PortalSetupNotice palette={palette} />} />
          <Route path="/settings/:settingId" element={<SettingDetail palette={palette} />} />
          <Route path="/services" element={<Services palette={palette} />} />
          <Route path="/services/:serviceId" element={<ServiceDetail palette={palette} />} />
          <Route path="/services/video-remote-interpreting-nationwide" element={<NationwideVri palette={palette} />} />
          <Route path="/locations/:locationId" element={<LocationService palette={palette} />} />
          <Route path="/about" element={<About palette={palette} />} />
          <Route path="/policies" element={<PoliciesLayout palette={palette} />}>
            <Route index element={<Navigate to="clients" replace />} />
            <Route path="clients" element={<PoliciesClients palette={palette} />} />
            <Route path="consumers" element={<PoliciesConsumers palette={palette} />} />
            <Route path="interpreters" element={<PoliciesInterpreters palette={palette} />} />
          </Route>
          <Route path="/contact" element={<Contact palette={palette} />} />
          <Route path="/privacy" element={<PrivacyPolicy palette={palette} />} />
          <Route path="/terms" element={<Terms palette={palette} />} />
          <Route path="/accessibility" element={<Accessibility palette={palette} />} />
          <Route path="/interpreter-community" element={<InterpreterCommunity palette={palette} />} />
        </Routes>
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
            <div>
              <h2>Services</h2>
              <ul>{footerServiceItems.map((item) => <li key={item.path}><Link to={item.path}>{item.label}</Link></li>)}</ul>
            </div>
            <div>
              <h2>Explore MLS</h2>
              <ul>
                <li><Link to="/about">About MLS</Link></li>
                <li><Link to="/clients">Client Resources</Link></li>
                <li><Link to="/deaf-and-hard-of-hearing">Deaf & Hard of Hearing</Link></li>
                <li><Link to="/blog">Blog & Insights</Link></li>
                <li><Link to="/interpreters">Interpreter Resources</Link></li>
                <li><Link to="/mentorship">Mentorship Program</Link></li>
                <li><Link to="/join-our-team">Join Our Network</Link></li>
                <li><Link to="/login">Portal Login</Link></li>
              </ul>
            </div>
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
                <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-white/70 md:mx-0">
                  Professional memberships and affiliations.
                </p>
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
