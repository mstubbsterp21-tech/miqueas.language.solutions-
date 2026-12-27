import { useEffect } from "react";

// Motion language is picked by the page's purpose, then by element type.
// Each effect runs once when a visible editorial element enters the viewport.
// The base styling never hides any content while waiting for JS or an observer.
const profiles = {
  editorial: { heading: "lift", image: "photo-settle", graphic: "node", duration: "560ms" },
  cinematic: { heading: "settle", image: "photo-light", graphic: "trace", duration: "640ms" },
  journey: { heading: "glide", image: "photo-rise", graphic: "node", duration: "480ms" },
  practical: { heading: "quiet", image: "photo-light", graphic: "trace", duration: "390ms" },
  narrative: { heading: "settle", image: "photo-settle", graphic: "node", duration: "520ms" },
  reading: { heading: "quiet", image: "photo-light", graphic: "trace", duration: "380ms" },
  studio: { heading: "glide", image: "photo-settle", graphic: "trace", duration: "560ms" },
  connection: { heading: "lift", image: "photo-rise", graphic: "node", duration: "510ms" },
};

const pageProfiles = {
  "/": "cinematic",
  "/about": "narrative",
  "/services": "editorial",
  "/resources": "connection",
  "/services/in-person-interpreting": "connection",
  "/services/video-remote-interpreting": "studio",
  "/services/video-remote-interpreting-nationwide": "studio",
  "/services/english-asl-translation": "studio",
  "/services/asl-english-translation": "narrative",
  "/settings/medical": "practical",
  "/settings/educational": "journey",
  "/settings/business": "studio",
  "/settings/community": "connection",
  "/clients": "editorial",
  "/clients/booking-guide": "journey",
  "/clients/working-with-interpreters": "connection",
  "/clients/pricing-billing": "practical",
  "/clients/ongoing-partnerships": "narrative",
  "/deaf-and-hard-of-hearing": "connection",
  "/deaf-and-hard-of-hearing/know-your-rights": "practical",
  "/deaf-and-hard-of-hearing/request-access": "journey",
  "/deaf-and-hard-of-hearing/communication-options": "studio",
  "/deaf-and-hard-of-hearing/working-with-interpreters": "narrative",
  "/deaf-and-hard-of-hearing/resources": "reading",
  "/deaf-and-hard-of-hearing/feedback": "practical",
  "/interpreters": "journey",
  "/interpreters/practice-guide": "practical",
  "/interpreter-community": "connection",
  "/join-our-team": "practical",
  "/mentorship": "narrative",
  "/mentorship/mentor-profile": "editorial",
  "/mentorship/interest-form": "practical",
  "/blog": "editorial",
  "/contact": "practical",
  "/privacy": "reading",
  "/terms": "reading",
  "/accessibility": "reading",
};

export function publicMotionProfile(pathname) {
  const path = pathname.replace(/\/$/, "") || "/";
  return pageProfiles[path] || (path.startsWith("/blog/") ? "reading"
    : path.startsWith("/policies") ? "practical"
    : path.startsWith("/locations/") ? "connection"
    : path.startsWith("/services/") ? "editorial"
    : path.startsWith("/settings/") ? "journey" : "reading");
}

const graphicSelectors = [
  ".rh-process-node", ".rh-loop-node", ".rh-item-symbol", ".rh-phase-dot",
  ".rh-role > svg", ".rh-modes > div > svg", ".rh-equation article > svg",
  ".rh-rights-card > svg:first-child", ".rh-feedback-channels article > svg",
  ".rh-directory-guide article > svg", ".rh-mosaic-card > svg:first-child",
  ".mls-story-orb", ".mls-story-process-icon", ".mls-story-mode-icon",
  ".mls-story-moments article > svg", ".mls-story-insights-icon",
  ".mlsm-service-icon", ".mlsm-flow-icon", ".mlsm-focus-icon", ".mlsm-access-icon", ".mls-v2-mentorship-list li > svg", ".mls-v2-process-icon", ".ir-step-icon", ".ir-standard-icon", ".ir-tool-icon",
  ".mls-v2-service-icon", ".mls-v2-audience-icon", ".mls-contact-method-icon",
].join(",");
const meters = ".rh-meter > span,.rh-minimum-bar > span,.mls-rate-rush-bar,[data-mls-motion-meter]";
const targetSelector = ["h1", "h2", "[data-mls-motion-heading]", "img", graphicSelectors, meters].join(",");
const stableZone = "fieldset, [role='alert'], [role='status'], [aria-live], [hidden], [aria-hidden='true']:not(svg), .mls-v2-quote-slide, .mls-founder-detail-content";
const alreadyAnimated = ".mls-v2-hero-photo-motion,.mls-v2-hero-copy,.mls-contact-hero-media,.mls-contact-hero-copy,.mls-network-background-media";

function elementEffect(element, profile) {
  const editorialBackground = element.matches(".mls-insights-hero-media img,.mlsm-hero-media img");
  if ((!editorialBackground && element.closest(stableZone)) || element.closest(alreadyAnimated)) return null;
  if (element.closest("form") && element.tagName !== "H1") return null;
  if (element.matches(meters)) return "meter";
  if (element.matches(graphicSelectors)) return profile.graphic;
  if (/^H[12]$/.test(element.tagName) || element.matches("[data-mls-motion-heading]")) return profile.heading;
  if (element.tagName === "IMG" && (element.alt?.trim() || editorialBackground) && !element.closest(".mls-mentor-initials")) {
    // Photos only; exclude icons, logos, avatars and tiny decorative marks.
    const {width, height} = element.getBoundingClientRect();
    if (width >= 170 && height >= 100 && !/logo|badge|brandmark|wordmark/i.test(element.alt)) return profile.image;
  }
  return null;
}

export function usePublicPageMotion(rootRef, pathname, reducedMotion) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion || !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const profile = profiles[publicMotionProfile(pathname)];
    const seen = new WeakSet();
    const played = new Set();
    const delays = new WeakMap();
    let active = true;
    const observer = new IntersectionObserver(entries => {
      if (!active) return;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        observer.unobserve(element);
        const effect = elementEffect(element, profile);
        if (!effect || !root.contains(element)) continue;
        element.style.setProperty("--mls-enter-delay", delays.get(element) || "0ms");
        element.style.setProperty("--mls-enter-duration", profile.duration);
        element.setAttribute("data-mls-enter", effect);
        played.add(element);
      }
    }, { threshold: 0.07, rootMargin: "0px 0px -2% 0px" });

    function register(container) {
      if (!(container instanceof Element)) return;
      const targets = [...(container.matches(targetSelector) ? [container] : []), ...container.querySelectorAll(targetSelector)];
      let graphicIndex = 0;
      for (const element of targets) {
        if (seen.has(element)) continue;
        const effect = elementEffect(element, profile);
        if (!effect && element.tagName !== "IMG") continue;
        // A lazy image can have no usable dimensions yet; reconsider on load.
        if (!effect) continue;
        seen.add(element);
        const sequence = element.matches(graphicSelectors) || element.matches(meters);
        delays.set(element, sequence ? `${(graphicIndex++ % 3) * 45}ms` : element.tagName === "IMG" ? "65ms" : "0ms");
        observer.observe(element);
      }
    }

    register(root);
    const mutationObserver = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) register(node);
        for (const node of record.removedNodes) {
          if (!(node instanceof Element)) continue;
          if (!root.contains(node)) {
            if (seen.has(node)) observer.unobserve(node);
            for (const element of node.querySelectorAll(targetSelector)) observer.unobserve(element);
          }
        }
      }
    });
    mutationObserver.observe(root, { childList: true, subtree: true });
    const imageLoad = event => { if (event.target instanceof HTMLImageElement) register(event.target); };
    root.addEventListener("load", imageLoad, true);
    return () => {
      active = false;
      observer.disconnect();
      mutationObserver.disconnect();
      root.removeEventListener("load", imageLoad, true);
      for (const element of played) {
        element.removeAttribute("data-mls-enter");
        element.style.removeProperty("--mls-enter-delay");
        element.style.removeProperty("--mls-enter-duration");
      }
    };
  }, [rootRef, pathname, reducedMotion]);
}
