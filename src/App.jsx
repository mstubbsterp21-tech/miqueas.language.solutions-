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
import InterpreterNetworkForm from "./components/InterpreterNetworkFormOptional";
import MenteeInterestForm from "./components/MenteeInterestForm";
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
import { ArrowRight, ChevronDown, Mail, Menu, Moon, Phone, Sun, X } from "lucide-react";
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

const navItems = [
  { path: "/services", label: "Services" },
  { path: "/about", label: "About" },
  { path: "/blog", label: "Blog" },
 ];
const resourceNavItems = [
  { path: "/clients", label: "Clients" },
  { path: "/interpreters", label: "Interpreters" },
  { path: "/deaf-and-hard-of-hearing", label: "Deaf & Hard of Hearing" },
];

const serviceNavItems = [
  { path: "/services/in-person-interpreting", label: "In-Person Interpreting" },
  { path: "/services/video-remote-interpreting", label: "Video Remote Interpreting" },
  { path: "/services/english-asl-translation", label: "English → ASL Translation" },
  { path: "/services/asl-english-translation", label: "ASL → English Translation" },
];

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

function BrandLockup({ palette, compact = false }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
      <img src={logo} alt="Miqueas Language Solutions logo" className={compact ? "rounded-lg bg-white p-1 h-11 w-auto shrink-0 object-contain sm:h-12" : "rounded-lg bg-white p-1 h-16 w-auto shrink-0 object-contain"} />
      <div className="min-w-0 flex-1 text-left">
        <div className={compact ? "max-w-[190px] whitespace-normal break-words text-sm font-bold leading-tight sm:max-w-none" : "whitespace-normal break-words text-lg font-bold leading-tight tracking-tight"} style={{ color: palette.charcoal }}>
          Miqueas Language Solutions
        </div>
        <div className={compact ? "mt-0.5 max-w-[190px] whitespace-normal break-words text-[11px] leading-snug sm:max-w-none" : "whitespace-normal break-words text-sm leading-snug"} style={{ color: palette.brandText }}>
          Bridging Perspectives. Delivering Understanding.
        </div>
      </div>
    </div>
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
  const [compact, setCompact] = useState(false);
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
    const update = () => setCompact(window.scrollY > 100);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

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
      <header className={`mls-public-header mls-premium-header sticky top-0 z-50 ${mobileOpen ? "flex max-h-[100dvh] flex-col" : ""}`} data-compact={compact}>
        <div className="mls-header-bar">
          <div className="mls-header-inner">
            <Link to="/" aria-label="Miqueas Language Solutions — Home" className="mls-header-brand min-w-0">
              <BrandLockup palette={palette} compact />
            </Link>
            <nav aria-label="Main navigation" className="mls-desktop-nav">
              <div className="flex items-center justify-center gap-1">
                {navItems.map((item) => item.path === "/services" ? (
                  <NavigationDropdown key={item.path}>
                    <summary className="mls-nav-item" data-active={pathname === "/services" || pathname.startsWith("/services/") || pathname.startsWith("/settings/")}>
                      Services <ChevronDown size={14} aria-hidden="true" />
                    </summary>
                    <div className="mls-nav-dropdown">
                      <div className="mls-nav-menu">
                        <Link to="/services" className="mls-nav-menu-primary">Explore all services <ArrowRight size={16} aria-hidden="true" /></Link>
                        {serviceNavItems.map((service) => <Link key={service.path} to={service.path}>{service.label}</Link>)}
                        <Link to="/services#service-finder">Find the right service</Link>
                      </div>
                    </div>
                  </NavigationDropdown>
                ) : (
                  <Link key={item.path} to={item.path} aria-current={pathname === item.path || pathname.startsWith(item.path + "/") ? "page" : undefined} className="mls-nav-item">{item.label}</Link>
                ))}
                <NavigationDropdown>
                  <summary className="mls-nav-item">Resources <ChevronDown size={14} aria-hidden="true" /></summary>
                  <div className="mls-nav-dropdown"><div className="mls-nav-menu">
                    {resourceNavItems.map((item) => <Link key={item.path} to={item.path}>{item.label}</Link>)}
                    <Link to="/policies">Policies</Link>
                  </div></div>
                </NavigationDropdown>
                <NavigationDropdown>
                  <summary className="mls-nav-item">Interpreters <ChevronDown size={14} aria-hidden="true" /></summary>
                  <div className="mls-nav-dropdown mls-nav-dropdown-end"><div className="mls-nav-menu">
                    <Link to="/join-our-team">Join Our Team</Link>
                    <Link to="/interpreters">Interpreter Resources</Link>
                    <a href="/mentor-profile/">Meet Your Mentor</a>
                    <Link to="/mentee-interest">Apply for Mentorship</Link>
                    <div className="mls-nav-auth"><InterpreterLoginButton palette={palette} /></div>
                  </div></div>
                </NavigationDropdown>
              </div>
            </nav>
            <div className="mls-header-actions">
              <Link to="/contact#request-form" className="mls-premium-button mls-header-request">Request Services <ArrowRight size={16} aria-hidden="true" /></Link>
              <button type="button" onClick={toggleTheme} className="mls-theme-control" aria-label={`Accessibility: switch to ${theme === "dark" ? "light" : "dark"} mode`}>
                {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              </button>
              <button type="button" className="mls-mobile-toggle" onClick={() => setMobileOpen((value) => !value)} aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls="mls-mobile-navigation">
                {mobileOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
        {mobileOpen && (
          <nav id="mls-mobile-navigation" aria-label="Mobile navigation" className="mls-mobile-panel mls-premium-mobile" onKeyDown={(event) => { if (event.key === "Escape") { setMobileOpen(false); document.querySelector('[aria-controls="mls-mobile-navigation"]')?.focus(); } }}>
            <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">
              <Link to="/contact#request-form" className="mls-premium-button mb-3" onClick={() => setMobileOpen(false)}>Request Services <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link to="/" className="mls-mobile-link" onClick={() => setMobileOpen(false)}>Home</Link>
              <details><summary className="mls-mobile-link">Services <ChevronDown size={16} aria-hidden="true" /></summary><div className="mls-mobile-subnav">
                <Link to="/services" onClick={() => setMobileOpen(false)}>All Services</Link>
                {serviceNavItems.map((item) => <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}>{item.label}</Link>)}
                <Link to="/services#service-finder" onClick={() => setMobileOpen(false)}>Find the right service</Link>
              </div></details>
              <Link to="/about" className="mls-mobile-link" onClick={() => setMobileOpen(false)}>About</Link>
              <Link to="/blog" className="mls-mobile-link" onClick={() => setMobileOpen(false)}>Blog</Link>
              <details><summary className="mls-mobile-link">Resources <ChevronDown size={16} aria-hidden="true" /></summary><div className="mls-mobile-subnav">
                {resourceNavItems.map((item) => <Link key={item.path} to={item.path} onClick={() => setMobileOpen(false)}>{item.label}</Link>)}
                <Link to="/policies" onClick={() => setMobileOpen(false)}>Policies</Link>
              </div></details>
              <details><summary className="mls-mobile-link">Interpreters & Mentorship <ChevronDown size={16} aria-hidden="true" /></summary><div className="mls-mobile-subnav">
                <Link to="/join-our-team" onClick={() => setMobileOpen(false)}>Join Our Team</Link>
                <Link to="/interpreters" onClick={() => setMobileOpen(false)}>Interpreter Resources</Link>
                <a href="/mentor-profile/">Meet Your Mentor</a>
                <Link to="/mentee-interest" onClick={() => setMobileOpen(false)}>Apply for Mentorship</Link>
                <Link to="/login" onClick={() => setMobileOpen(false)}>Portal Login</Link>
              </div></details>
              <div className="mt-4 border-t pt-4">
                <a href="tel:+13213798010" className="mls-mobile-link"><Phone size={16} aria-hidden="true" />(321) 379-8010</a>
                <a href="mailto:m.stubbs@miqueaslanguagesolutions.com" className="mls-mobile-link"><Mail size={16} aria-hidden="true" /><span className="min-w-0 break-all">Email MLS</span></a>
              </div>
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
          <Route path="/join-our-team" element={<InterpreterNetworkForm palette={palette} />} />
          <Route path="/mentee-interest" element={<MenteeInterestForm palette={palette} />} />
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

      <footer className={`${pathname === "/" ? "mt-0" : "mt-16"} mls-premium-footer bg-[#202020] px-5 pt-12 pb-8 text-white md:px-8 md:pt-14`}>
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-10 text-center md:text-left lg:grid-cols-[1.25fr_0.8fr_0.9fr_1.15fr]">
            <div className="space-y-5">
              <Link to="/" className="mx-auto flex w-full min-w-0 max-w-full items-center gap-3 rounded-lg bg-white px-3 py-2 text-left transition md:mx-0">
                <img src={logo} alt="Miqueas Language Solutions logo" className="h-12 w-auto shrink-0 object-contain sm:h-14" />
                <div className="min-w-0 flex-1 text-left">
                  <div className="whitespace-normal break-words text-sm font-bold leading-tight text-[#464747] sm:text-base">Miqueas Language Solutions</div>
                  <div className="mt-1 whitespace-normal break-words text-xs font-semibold leading-snug text-[#721100]">Bridging Perspectives. Delivering Understanding.</div>
                </div>
              </Link>
              <p className="mx-auto max-w-md text-sm leading-7 text-white/75 md:mx-0">
                Professional ASL/English interpreting and ASL video translation services built around clarity, access, and genuine human connection.
              </p>
              <Link to="/contact" className="inline-flex rounded-2xl px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5" style={{ backgroundColor: lightPalette.burgundy }}>
                Request Services
              </Link>
            </div>

            <div>
              <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#dd7d00]">Services</h2>
              <div className="flex flex-col gap-3 text-sm text-white/75">
                {footerServiceItems.map((item) => (
                  <Link key={item.path} to={item.path} className="transition hover:text-white">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#dd7d00]">Quick Links</h2>
              <div className="flex flex-col gap-3 text-sm text-white/75">
                <Link to="/about" className="transition hover:text-white">About MLS</Link>
                <Link to="/blog" className="transition hover:text-white">Blog</Link>
                <Link to="/clients" className="transition hover:text-white">Client Information</Link>
                <Link to="/interpreters" className="transition hover:text-white">Interpreter Information</Link>
                <Link to="/deaf-and-hard-of-hearing" className="transition hover:text-white">Deaf & Hard of Hearing</Link>
                <Link to="/join-our-team" className="transition hover:text-white">Join Our Roster</Link>
                <Link to="/login" className="transition hover:text-white">Interpreter Login</Link>
                <Link to="/policies" className="transition hover:text-white">Policies</Link>
              </div>
            </div>

            <div className="mls-footer-contact">
              <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.22em] text-[#dd7d00]">Contact</h2>
              <div className="space-y-4 text-sm text-white/75">
                <a href="tel:+13213798010" className="flex items-center justify-center gap-3 transition hover:text-white md:justify-start"><Phone size={17} style={{ color: lightPalette.gold }} /><span>(321) 379-8010</span></a>
                <a href="mailto:m.stubbs@miqueaslanguagesolutions.com" className="flex items-start justify-center gap-3 transition hover:text-white md:justify-start"><Mail size={17} style={{ color: lightPalette.gold, flexShrink: 0 }} /><span className="break-all text-left">m.stubbs@miqueaslanguagesolutions.com</span></a>
                <div className="flex justify-center gap-3 pt-2">
                  {socialItems.map(({ href, label, Icon }) => (
                    <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-[#dd7d00]">
                      <Icon size={17} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-7 text-center md:text-left">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-[#dd7d00]">Professional Affiliations</h2>
                <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-white/70 md:mx-0">
                  Proudly connected to professional interpreting organizations and continuing standards of practice.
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

          <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 text-center md:flex-row md:items-center md:justify-between md:text-left">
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
