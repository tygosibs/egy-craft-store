import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

interface StaggeredRevealProps {
  children: React.ReactNode;
  index?: number;
  className?: string;
}

export const StaggeredReveal: React.FC<StaggeredRevealProps> = ({
  children,
  index = 0,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedMetricProps {
  value: number;
  suffix?: string;
  prefix?: string;
}

export const AnimatedMetric: React.FC<AnimatedMetricProps> = ({
  value,
  suffix = '',
  prefix = '',
}) => {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started.current) {
          started.current = true;
          const duration = 650;
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(value * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display.toLocaleString('ar-EG')}
      {suffix}
    </span>
  );
};

interface CraftMarqueeProps {
  items: string[];
  accentColor: string;
  textColor: string;
  borderColor: string;
  surfaceColor: string;
}

export const CraftMarquee: React.FC<CraftMarqueeProps> = ({
  items,
  accentColor,
  textColor,
  borderColor,
  surfaceColor,
}) => {
  return (
    <div
      className="w-full max-w-full overflow-hidden py-3 border-y select-none"
      style={{
        backgroundColor: surfaceColor,
        borderColor,
        color: textColor,
      }}
    >
      <div className="flex w-max gap-8 animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
        {[...items, ...items].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-3 shrink-0 text-xs font-medium">
            <span
              className="w-1.5 h-1.5 rotate-45 shrink-0"
              style={{ backgroundColor: accentColor }}
            />
            <span className="whitespace-nowrap">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
