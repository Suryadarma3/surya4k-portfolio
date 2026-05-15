import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useVelocity,
  useMotionValue,
  useAnimationFrame,
} from "motion/react";

// Wrap helper for marquee looping
const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

// =============================================================================
// 1) ScrollSectionDots — floating right-side navigation that shows current
//    section as the user scrolls. Signature premium-portfolio touch.
//    Pure additive: does not touch existing Navbar/sections.
// =============================================================================
export type SectionDef = { id: string; label: string };

interface ScrollSectionDotsProps {
  sections: SectionDef[];
}

export const ScrollSectionDots: React.FC<ScrollSectionDotsProps> = ({
  sections,
}) => {
  const [active, setActive] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const onScroll = () => {
      const mid = window.innerHeight / 2;
      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          setActive(sec.id);
          return;
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="hidden xl:flex fixed right-8 top-1/2 -translate-y-1/2 z-40 flex-col gap-4 items-end pointer-events-auto"
    >
      {/* Vertical line behind dots */}
      <div className="absolute right-[5px] top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-gold-antique/15 to-transparent" />

      {sections.map((sec) => {
        const isActive = active === sec.id;
        return (
          <button
            key={sec.id}
            onClick={() =>
              document
                .getElementById(sec.id)
                ?.scrollIntoView({ behavior: "smooth" })
            }
            className="group relative flex items-center gap-4"
            aria-label={`Scroll to ${sec.label}`}
          >
            <span
              className={`text-[10px] font-bold uppercase tracking-[0.25em] transition-all duration-500 ${
                isActive
                  ? "text-gold-bright opacity-100 translate-x-0"
                  : "text-blue-gray/40 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0"
              }`}
            >
              {sec.label}
            </span>
            <span className="relative flex items-center justify-center w-3 h-3">
              <span
                className={`relative block rounded-full transition-all duration-500 border ${
                  isActive
                    ? "w-3 h-3 bg-gold-antique border-gold-bright shadow-[0_0_15px_rgba(232,208,138,0.6)]"
                    : "w-1.5 h-1.5 bg-transparent border-gold-antique/40 group-hover:border-gold-antique/80 group-hover:bg-gold-antique/20 group-hover:scale-125"
                }`}
              />
              {isActive && (
                <motion.span
                  className="absolute w-3 h-3 rounded-full bg-gold-bright/30 pointer-events-none"
                  animate={{ scale: [1, 2.4, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              )}
            </span>
          </button>
        );
      })}
    </motion.div>
  );
};

// =============================================================================
// 2) VelocityMarquee — horizontal text strip whose speed and direction track
//    the user's scroll velocity. Faster scroll = faster marquee. Reverse scroll
//    flips direction. This is the signature "premium agency portfolio" effect.
// =============================================================================
interface VelocityMarqueeProps {
  text: string;
  baseVelocity?: number;
}

export const VelocityMarquee: React.FC<VelocityMarqueeProps> = ({
  text,
  baseVelocity = 30,
}) => {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 400,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], {
    clamp: false,
  });

  // Loop the translation between -20% and -5% so the row keeps feeling endless
  const x = useTransform(baseX, (v) => `${wrap(-20, -5, v)}%`);

  const directionFactor = useRef(1);

  useAnimationFrame((_t, delta) => {
    let moveBy = directionFactor.current * baseVelocity * (delta / 1000);

    // Reverse marquee direction when user scrolls the opposite way
    if (velocityFactor.get() < 0) {
      directionFactor.current = -1;
    } else if (velocityFactor.get() > 0) {
      directionFactor.current = 1;
    }

    moveBy += directionFactor.current * moveBy * velocityFactor.get();
    baseX.set(baseX.get() + moveBy);
  });

  const items = Array.from({ length: 6 });

  return (
    <section
      aria-hidden="true"
      className="relative overflow-hidden border-y border-gold-antique/10 bg-[#0a0a0f]/40 backdrop-blur-sm py-8 md:py-14 select-none z-10"
    >
      <motion.div
        style={{ x }}
        className="flex whitespace-nowrap gap-10 md:gap-16 text-3xl sm:text-5xl md:text-7xl font-heading italic leading-none"
      >
        {items.map((_, i) => (
          <span
            key={i}
            className="flex items-center gap-10 md:gap-16 shrink-0"
          >
            <span
              className={
                i % 2 === 0
                  ? "text-cream-white/40"
                  : "text-gold-antique/60 drop-shadow-[0_0_15px_rgba(201,168,76,0.2)]"
              }
            >
              {text}
            </span>
            <span className="text-gold-bright/70 text-2xl md:text-4xl">
              ✦
            </span>
          </span>
        ))}
      </motion.div>

      {/* Soft edge fades to blend with section background */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 md:w-48 bg-gradient-to-r from-[#0a0a0f] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 md:w-48 bg-gradient-to-l from-[#0a0a0f] to-transparent" />

      {/* Subtle gold underline at bottom */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-1/3 h-px bg-gradient-to-r from-transparent via-gold-antique/40 to-transparent" />
    </section>
  );
};
