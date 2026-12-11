import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { buttonClasses } from '@/components/ui/button';

/** Final call-to-action band. */
export async function CtaBand() {
  const t = await getTranslations('sections.cta');

  return (
    <section className="section border-t border-border/60">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-surface p-10 text-center shadow-card md:p-16">
          <div className="glow-dot start-[15%] top-[-60px] h-52 w-52 bg-primary/25" aria-hidden="true" />
          <div
            className="glow-dot end-[12%] bottom-[-70px] h-56 w-56 bg-accent/20 [animation-delay:1.2s]"
            aria-hidden="true"
          />
          <h2 className="relative text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {t('title')}
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-base leading-7 text-muted">
            {t('subtitle')}
          </p>
          <div className="relative mt-8">
            <Link href="/contact" className={buttonClasses('primary', 'lg')}>
              {t('button')}
              <ArrowRight className="h-4 w-4 rtl:hidden" aria-hidden="true" />
              <ArrowRight className="hidden h-4 w-4 -scale-x-100 rtl:block" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
