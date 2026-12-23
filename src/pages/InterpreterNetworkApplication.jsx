import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import InterpreterNetworkForm from "../components/InterpreterNetworkFormOptional";

export default function InterpreterNetworkApplication({ palette }) {
  const pageRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: pageRef,
    offset: ["start end", "end start"],
  });
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);

  return (
    <div className="mls-network-background" ref={pageRef}>
      <div className="mls-network-background-media" aria-hidden="true">
        <motion.img
          src="/interpreter-network-background.webp"
          alt=""
          width={621}
          height={412}
          draggable={false}
          style={{ y: reduceMotion ? 0 : backgroundY }}
        />
      </div>
      <div className="mls-network-background-content">
        <InterpreterNetworkForm palette={palette} />
      </div>
    </div>
  );
}
