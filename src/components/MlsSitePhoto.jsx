import { useState } from "react";

// Keeps the existing layout intact until the matching photo is present in /public.
export default function MlsSitePhoto({ name, alt, className = "", priority = false }) {
  const [failed, setFailed] = useState(false);
  if (!name || failed) return null;
  return (
    <img
      src={name === "home-hero" ? "/home-hero.webp" : `/${name}.png`}
      srcSet={name === "home-hero" ? "/home-hero-mobile.webp 800w, /home-hero.webp 1448w" : undefined}
      sizes={name === "home-hero" ? "(max-width: 850px) 100vw, 64vw" : undefined}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      onError={() => setFailed(true)}
      className={`block w-full rounded-[1.25rem] object-cover ${className}`}
    />
  );
}
