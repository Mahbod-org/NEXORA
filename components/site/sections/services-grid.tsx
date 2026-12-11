import { getTranslations } from 'next-intl/server';
import {
  ArrowRight,
  Bot,
  Boxes,
  Code2,
  Gauge,
  Globe,
  Layout,
  Server,
  Terminal,
} from 'lucide-react';
import { SectionHeading } from './section-heading';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import type { PublicService } from '@/lib/queries';
import { Link } from '@/lib/i18n/navigation';

const ICONS: Record<string, typeof Boxes> = {
  code: Code2,
  layout: Layout,
  server: Server,
  terminal: Terminal,
  bot: Bot,
  gauge: Gauge,
  boxes: Boxes,
  globe: Globe,
};

/** Services grid fed by published services from the database. */
export async function ServicesGrid({
  services,
  showAllLink = true,
}: {
  services: PublicService[];
  showAllLink?: boolean;
}) {
  const t = await getTranslations('sections.services');
  const tCommon = await getTranslations('common');

  return (
    <section className="section border-t border-border/60" aria-labelledby="services-title">
      <div className="container-x">
        <SectionHeading
          namespace="sections.services"
          action={
            showAllLink ? (
              <Link href="/services" className="text-sm text-primary">
                {t('viewAll')}
                <ArrowRight className="h-4 w-4 rtl:hidden" aria-hidden="true" />
                <ArrowRight className="hidden h-4 w-4 -scale-x-100 rtl:block" aria-hidden="true" />
              </Link>
            ) : undefined
          }
        />

        {services.length === 0 ? (
          <EmptyState
            title={tCommon('emptyProjectsTitle')}
            description={tCommon('emptyProjectsDescription')}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = (service.icon && ICONS[service.icon]) || Boxes;
              return (
                <article
                  key={service.id}
                  className="group relative flex flex-col rounded-xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card-hover"
                >
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent transition-all duration-300 group-hover:bg-accent/20 group-hover:shadow-glow-sm">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2.5 text-lg font-semibold text-foreground">
                    {service.title}
                  </h3>
                  <p className="mb-4 text-sm leading-7 text-muted">{service.description}</p>
                  {service.features.length > 0 ? (
                    <ul className="mb-6 space-y-1.5 text-sm text-muted">
                      {service.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            aria-hidden="true"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="mt-auto">
                    <Link href="/contact" className="text-sm font-medium text-primary">
                      {t('cta')} →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
