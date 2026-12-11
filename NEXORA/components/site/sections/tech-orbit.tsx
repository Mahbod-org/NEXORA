'use client';

/**
 * Decorative animated visual: tech labels orbiting a glowing core.
 * Pure CSS animation (no layout thrash), reduced-motion friendly.
 */
const RING_TECHS = [
  { label: 'React', angle: 0 },
  { label: 'TypeScript', angle: 60 },
  { label: 'Node.js', angle: 120 },
  { label: 'PostgreSQL', angle: 180 },
  { label: 'Python', angle: 240 },
  { label: 'Docker', angle: 300 },
];

export function TechOrbit() {
  const radius = 150;

  return (
    <div
      className="pointer-events-none absolute start-1/2 top-1/2 -z-0 hidden h-0 w-0 sm:block"
      aria-hidden="true"
    >
      {/* soft core */}
      <div className="glow-dot start-[-70px] top-[-70px] h-36 w-36 bg-primary/20" />
      {/* ring */}
      <div
        className="absolute start-[-170px] top-[-170px] h-[340px] w-[340px] rounded-full border border-border/50 animate-spin-slow"
      >
        {RING_TECHS.map((tech) => {
          const rad = (tech.angle * Math.PI) / 180;
          const x = Math.cos(rad) * radius;
          const y = Math.sin(rad) * radius;
          return (
            <span
              key={tech.label}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
              }}
            >
              <span className="whitespace-nowrap rounded-full border border-border bg-surface/90 px-3 py-1 font-mono text-[11px] text-muted shadow-card backdrop-blur">
                {tech.label}
              </span>
            </span>
          );
        })}
      </div>
      {/* inner dashed ring, counter-rotating */}
      <div className="absolute start-[-120px] top-[-120px] h-[240px] w-[240px] rounded-full border border-dashed border-accent/25 [animation:spin-slow_16s_linear_infinite_reverse]" />
    </div>
  );
}
