import { useEffect } from "react";

// Shared motion vocabulary. Page profiles vary amplitude, not the underlying
// behavior: every editorial element follows actual viewport position in both
// directions. No playback timers, hidden initial states or scroll interception.
const profiles = {
  editorial: { heading: "lift", image: "photo-settle", graphic: "node", strength: 1 },
  cinematic: { heading: "settle", image: "photo-rise", graphic: "trace", strength: 1 },
  journey: { heading: "glide", image: "photo-rise", graphic: "node", strength: .9 },
  practical: { heading: "quiet", image: "photo-light", graphic: "trace", strength: .65 },
  narrative: { heading: "settle", image: "photo-settle", graphic: "node", strength: .9 },
  reading: { heading: "quiet", image: "photo-light", graphic: "trace", strength: .55 },
  studio: { heading: "glide", image: "photo-settle", graphic: "trace", strength: .9 },
  connection: { heading: "lift", image: "photo-rise", graphic: "node", strength: 1 },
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
const heroMedia = [
  ".mls-v2-hero-photo-motion", ".mls-section-hero-media img",
  ".mls-about-hero-media img", ".mls-services-hero-media img",
  ".mls-contact-hero-media img", ".mls-insights-hero-media img",
  ".mlsm-hero-media img",
].join(",");
const networkMedia = ".mls-network-background-media img";
const editorialPhotos = ".mls-editorial-tile-image img,.mls-setting-editorial-photo img,.mls-resource-tile-photo,.mls-story-photo img,.rh-hero-image img";
const headingSelector = "h1,h2,h3,h4,[data-mls-motion-heading]";
const targetSelector = [headingSelector, "img", heroMedia, graphicSelectors, meters, ".mls-founder-rail"].join(",");
const stableZone = "form,fieldset,button,input,select,textarea,summary,[role='alert'],[role='status'],[aria-live],[hidden],[inert],.mls-v2-quote-slide,.mls-founder-detail-content,.mls-finder-choice,.mls-contact-form-panel,.mls-network-background-content";
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };

// Pure mapping: no dependence on time or previous scroll direction.
// Content settles before the reading zone and moves away near the top edge.
export function editorialScrollState(center, viewportHeight) {
  const position = center / Math.max(viewportHeight, 1);
  const entry = smooth((position - .68) / .32);
  const exit = smooth((.24 - position) / .24);
  return { edge: entry + exit, direction: entry - exit * .65 };
}

export function heroScrollProgress(top, height, viewportHeight) {
  const start = viewportHeight * .25;
  return clamp((start - top) / Math.max(height + start, 1));
}

function elementEffect(element, profile) {
  if (element.matches(heroMedia)) return "hero";
  if (element.matches(networkMedia)) return "background";
  if (element.matches(".mls-founder-rail")) return "rail";
  if (element.closest(stableZone)) return null;
  if (element.matches(meters)) return "meter";
  if (element.closest("[aria-hidden='true']:not(svg)")) return null;
  if (element.matches(graphicSelectors)) {
    // Avoid stacking effects when an icon is inside an animated icon holder.
    return element.parentElement?.closest(graphicSelectors) ? null : profile.graphic;
  }
  if (element.matches(headingSelector)) return profile.heading;
  if (element.tagName === "IMG" && (element.alt?.trim() || element.matches(editorialPhotos)) &&
      !element.closest(".mls-mentor-initials") && !/logo|badge|brandmark|wordmark/i.test(element.alt)) {
    const { width, height } = element.getBoundingClientRect();
    if (width >= 140 && height >= 85) return profile.image;
  }
  return null;
}

function setMotion(element, state, values) {
  const [x, y, scaleX, scaleY] = values;
  const key = values.map(value => value.toFixed(4)).join(",");
  if (state.key === key) return;
  state.key = key;
  state.y = y;
  element.style.setProperty("--mls-scroll-x", x.toFixed(2) + "px");
  element.style.setProperty("--mls-scroll-y", y.toFixed(2) + "px");
  element.style.setProperty("--mls-scroll-scale-x", scaleX.toFixed(4));
  element.style.setProperty("--mls-scroll-scale-y", scaleY.toFixed(4));
}

function clearMotion(element) {
  element.removeAttribute("data-mls-scroll");
  for (const property of ["x", "y", "scale-x", "scale-y"]) {
    element.style.removeProperty("--mls-scroll-" + property);
  }
}

function visualValues(effect, rect, height, strength, mobile) {
  if (effect === "hero") {
    const p = heroScrollProgress(rect.top, rect.height, height);
    // Match the home hero: gently zoom as it scrolls away. The zoom always
    // covers the translation so the image edges never expose the background.
    const scale = mobile ? 1.025 + .05 * p : 1.045 + .095 * p;
    return [0, rect.height * (mobile ? .025 : .055) * p, scale, scale];
  }
  if (effect === "background") {
    const p = clamp((height - rect.top) / Math.max(rect.height + height, 1));
    return [0, height * (p - .5) * (mobile ? .045 : .1), 1, 1];
  }
  const { edge, direction } = editorialScrollState(rect.top + rect.height / 2, height);
  const d = direction * strength, e = edge * strength;
  if (effect === "lift") return [0, 22 * d, 1, 1];
  if (effect === "glide") return [mobile ? 0 : -8 * d, 16 * d, 1, 1];
  if (effect === "settle") return [0, 15 * d, 1 - .012 * e, 1 - .012 * e];
  if (effect === "quiet") return [0, 10 * d, 1, 1];
  if (effect === "photo-rise") return [0, 12 * d, 1 - .024 * e, 1 - .024 * e];
  if (effect === "photo-settle") return [0, 5 * d, 1 - .035 * e, 1 - .035 * e];
  if (effect === "photo-light") return [0, 5 * d, 1 - .015 * e, 1 - .015 * e];
  if (effect === "node") return [0, 6 * d, 1 - .075 * e, 1 - .075 * e];
  if (effect === "trace") return [0, 3 * d, 1 - .04 * e, 1 - .04 * e];
  if (effect === "meter" || effect === "rail") return [0, 0, 1 - .12 * e, 1];
  return [0, 0, 1, 1];
}

export function usePublicPageMotion(rootRef, pathname, reducedMotion) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const profile = profiles[publicMotionProfile(pathname)];
    let stop = () => {};

    function setup() {
      if (preference.matches) return () => {};
      const states = new Map();
      const nearby = new Set();
      let frame = 0;
      let active = true;

      function render() {
        frame = 0;
        if (!active || preference.matches) return;
        const height = window.innerHeight;
        const mobile = window.innerWidth < 768;
        const strength = profile.strength * (mobile ? .55 : 1);
        const updates = [];
        // Batch layout reads before any style writes. Measurements use stable
        // media containers or the element center corrected for our last translate.
        for (const element of nearby) {
          const state = states.get(element);
          if (!state || !root.contains(element)) continue;
          const bounds = state.anchor.getBoundingClientRect();
          if (!bounds.width || !bounds.height) {
            updates.push([element, state, [0, 0, 1, 1]]);
            continue;
          }
          if (element === document.activeElement) {
            updates.push([element, state, [0, 0, 1, 1]]);
            continue;
          }
          const rect = { top: bounds.top, height: bounds.height };
          if (state.anchor === element) {
            rect.top -= state.y || 0;
          }
          updates.push([element, state, visualValues(state.effect, rect, height, strength, mobile)]);
        }
        for (const [element, state, values] of updates) setMotion(element, state, values);
      }

      function schedule() {
        if (active && !frame) frame = requestAnimationFrame(render);
      }

      // Only nearby content participates in each scroll frame. The observer
      // gates work; it does not start, stop, or replay time-based animations.
      const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) nearby.add(entry.target);
          else nearby.delete(entry.target);
        }
        schedule();
      }, { rootMargin: "220px 0px", threshold: 0 }) : null;

      function register(container) {
        if (!(container instanceof Element)) return;
        const targets = [...(container.matches(targetSelector) ? [container] : []), ...container.querySelectorAll(targetSelector)];
        for (const element of targets) {
          if (states.has(element)) continue;
          const effect = elementEffect(element, profile);
          if (!effect) continue;
          const anchor = effect === "hero" ? element.parentElement
            : effect === "background" ? element.closest(".mls-network-background")
            : effect === "rail" ? element.closest(".mls-founder-viewport") : element;
          if (!anchor) continue;
          states.set(element, { effect, anchor, y: 0 });
          element.setAttribute("data-mls-scroll", effect);
          // Initial paint is safe and visible even before observer delivery.
          nearby.add(element);
          observer?.observe(element);
        }
        schedule();
      }

      function unregister(container) {
        if (!(container instanceof Element) || root.contains(container)) return;
        for (const element of [container, ...container.querySelectorAll("[data-mls-scroll]")]) {
          if (!states.has(element)) continue;
          nearby.delete(element);
          states.delete(element);
          observer?.unobserve(element);
          clearMotion(element);
        }
      }

      register(root);
      const mutations = new MutationObserver(records => {
        for (const record of records) {
          for (const node of record.removedNodes) unregister(node);
          for (const node of record.addedNodes) register(node);
        }
        schedule();
      });
      mutations.observe(root, { childList: true, subtree: true });
      const resize = "ResizeObserver" in window ? new ResizeObserver(() => { register(root); schedule(); }) : null;
      resize?.observe(root);
      const onResize = () => { register(root); schedule(); };
      const imageLoad = event => { if (event.target instanceof HTMLImageElement) register(event.target); schedule(); };
      root.addEventListener("load", imageLoad, true);
      root.addEventListener("focusin", schedule);
      root.addEventListener("focusout", schedule);
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      return () => {
        active = false;
        cancelAnimationFrame(frame);
        observer?.disconnect();
        mutations.disconnect();
        resize?.disconnect();
        root.removeEventListener("load", imageLoad, true);
        root.removeEventListener("focusin", schedule);
        root.removeEventListener("focusout", schedule);
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", onResize);
        for (const element of states.keys()) clearMotion(element);
      };
    }

    const sync = () => { stop(); stop = setup(); };
    sync();
    preference.addEventListener("change", sync);
    return () => { preference.removeEventListener("change", sync); stop(); };
  }, [rootRef, pathname, reducedMotion]);
}
