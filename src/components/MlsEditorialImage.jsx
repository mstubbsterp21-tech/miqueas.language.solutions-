import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Photo-led editorial frames for MLS's public resource pages.
 * The image area is omitted when the asset has not yet been published.
 * Keep instructional graphics complete by using fit="contain".
 */
export default function MlsEditorialImage({
  name,
  alt,
  className = "",
  imageClassName = "",
  fit = "cover",
  aspect = "aspect-[4/3]",
  priority = false,
  caption,
  expand = false,
  // Historical tilt prop is accepted by callers; imagery is now stationary and readable.
}) {
  const [missing, setMissing] = useState(false);
  const reducedMotion = useReducedMotion();
  if (!name || missing) return null;

  const src = `/${name}.webp`;
  const appearance = reducedMotion ? {} : {
    initial: { opacity: 1, y: 8 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.16 },
    transition: { duration: 0.28, ease: [0.2, 0.7, 0.2, 1] },
  };
  const image = (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={() => setMissing(true)}
      className={`h-full w-full transition-transform duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${fit === "contain" ? "object-contain" : "object-cover"} ${imageClassName}`}
    />
  );

  return (
    <motion.figure
      {...appearance}
      className={`group relative min-w-0 overflow-hidden rounded-xl bg-[#f7f3ef] ${className}`}
    >
      <div className={`relative w-full overflow-hidden ${aspect}`}>
        {expand ? (
          <a href={src} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size guide: ${alt}`} className="block h-full w-full cursor-zoom-in focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-[#dd7d00]">
            {image}
          </a>
        ) : image}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-[#721100]/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none" />
      </div>
      {caption && <figcaption className="px-5 py-3 text-xs font-semibold leading-5 text-[#555]">{caption}</figcaption>}
    </motion.figure>
  );
}
