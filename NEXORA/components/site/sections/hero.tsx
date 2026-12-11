'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { buttonClasses } from '@/components/ui/button';
import { TechOrbit } from '@/components/site/sections/tech-orbit';

const TERMINAL_LINES = [
  '$ nexora create --project "your-idea"',
  '✔ architecture designed',
  '✔ data model & API typed',
  '✔ tests passing (48/48)',
  '✔ deployed to production',
];

function useTypewriter(lines: string[], speed = 46, pause = 1400) {
  const [progress, setProgress] = useState({ line: 0, chars: 0 });

  useEffect(() => {
    const current = lines[progress.line % lines.length] ?? '';
    let timer: ReturnType<typeof setTimeout>;

    if (progress.chars < current.length) {
      timer = setTimeout(
        () => setProgress((p) => ({ ...p, chars: p.chars + 1 })),
        speed
      );
    } else {
      timer = setTimeout(
        () =>
          setProgress((p) =>
            p.line + 1 >= lines.length ? { line: 0, chars: 0 } : { line: p.line + 1, chars: 0 }
          ),
        pause
      );
    }
    return () => clearTimeout(timer);
  }, [progress, lines, speed, pause]);

  return useMemo(() => {
    const done = lines.slice(0, progress.line);
    const current = (lines[progress.line] ?? '').slice(0, progress.chars);
    return { done, current };
  }, [lines, progress]);
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const item = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

/** Premium hero section with animated terminal + orbiting technology visual. */
export function Hero() {
  const t = useTranslations('hero');
  const { done, current } = useTypewriter(TERMINAL_LINES);

  return (
    <section className="relative overflow-hidden">
      {/* backdrop */}
      <div className="tech-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="glow-dot start-[10%] top-[-80px] h-72 w-72" aria-hidden="true" />
      <div
        className="glow-dot end-[8%] top-[120px] h-80 w-80 [animation-delay:1.4s]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background"
        aria-hidden="true"
      />

      <div className="container-x relative grid items-center gap-14 py-20 md:py-28 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div
            variants={item}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface/70 px-4 py-1.5 text-sm text-muted backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {t('available')}
          </motion.div>

          <motion.h1
            variants={item}
            className="text-4xl font-extrabold leading-[1.15] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
          >
            {t('title1')}
            <br />
            <span className="text-gradient">{t('title2')}</span>
          </motion.h1>

          <motion.p variants={item} className="mt-6 max-w-xl text-lg leading-8 text-muted">
            {t('subtitle')}
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/projects" className={buttonClasses('primary', 'lg')}>
              {t('ctaPrimary')}
              <ArrowRight className="h-4 w-4 rtl:hidden" aria-hidden="true" />
              <ArrowRight className="hidden h-4 w-4 -scale-x-100 rtl:block" aria-hidden="true" />
            </Link>
            <Link href="/contact" className={buttonClasses('secondary', 'lg')}>
              <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
              {t('ctaSecondary')}
            </Link>
          </motion.div>

          <motion.p
            variants={item}
            className="mt-8 hidden items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted/80 sm:flex"
          >
            <span className="h-px w-10 bg-border" aria-hidden="true" />
            {t('badge')}
          </motion.p>
        </motion.div>

        {/* terminal + orbit */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }}
          className="relative mx-auto w-full max-w-md"
        >
          <TechOrbit />
          <div className="glass relative z-10 rounded-2xl p-1 shadow-glow">
            <div className="rounded-xl bg-background/90 p-5">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-red-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                <span className="ms-2 font-mono text-xs text-muted">nexora — zsh</span>
              </div>
              <div className="min-h-[132px] font-mono text-[13px] leading-7 text-muted" aria-hidden="true">
                {done.map((line) => (
                  <div key={line} className={line.startsWith('$') ? 'text-foreground' : 'text-accent'}>
                    {line}
                  </div>
                ))}
                <div className="text-foreground">
                  {current}
                  <span className="animate-blink text-primary">▌</span>
                </div>
              </div>
              <p className="mt-4 border-t border-border/70 pt-3 text-center text-xs text-muted/80">
                {t('terminalHint')}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
