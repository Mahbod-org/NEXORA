import { getTranslations } from 'next-intl/server';
import { Star } from 'lucide-react';
import { SectionHeading } from './section-heading';
import { EmptyState } from '@/components/ui/empty-state';
import { Badge } from '@/components/ui/badge';
import type { PublicTestimonial } from '@/lib/queries';

/** Testimonials grid fed by published testimonials from the database. */
export async function Testimonials({
  testimonials,
}: {
  testimonials: PublicTestimonial[];
}) {
  const t = await getTranslations('sections.testimonials');
  const tCommon = await getTranslations('common');

  return (
    <section className="section border-t border-border/60" aria-labelledby="testimonials-title">
      <div className="container-x">
        <SectionHeading namespace="sections.testimonials" align="center" />
        {testimonials.length === 0 ? (
          <EmptyState
            title={tCommon('emptyTestimonialsTitle')}
            description={tCommon('emptyTestimonialsDescription')}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.id}
                className="flex flex-col rounded-xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="mb-4 flex items-center gap-1" aria-label={`${testimonial.rating}/5`}>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star
                      key={index}
                      className={`h-4 w-4 ${
                        index < testimonial.rating ? 'fill-amber-400 text-amber-400' : 'text-border'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="mb-5 flex-1 text-sm leading-7 text-foreground/90">
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="flex items-center gap-3 border-t border-border/60 pt-4">
                  {testimonial.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={testimonial.avatarUrl}
                      alt=""
                      className="h-10 w-10 rounded-full border border-border object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 font-semibold text-accent">
                      {testimonial.authorName.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-foreground">
                      {testimonial.authorName}
                    </div>
                    <div className="truncate text-xs text-muted">
                      {testimonial.authorRole}
                      {testimonial.company ? ` · ${testimonial.company}` : ''}
                    </div>
                  </div>
                  <span className="ms-auto">
                    <Badge variant="muted">{t('note')}</Badge>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
