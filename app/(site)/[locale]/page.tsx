import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/site/sections/hero';
import { Skills } from '@/components/site/sections/skills';
import { ServicesGrid } from '@/components/site/sections/services-grid';
import { FeaturedProjects } from '@/components/site/sections/featured-projects';
import { Testimonials } from '@/components/site/sections/testimonials';
import { LatestArticles } from '@/components/site/sections/latest-articles';
import { CtaBand } from '@/components/site/sections/cta';
import { ContactForm } from '@/components/site/sections/contact-form';
import { SectionHeading } from '@/components/site/sections/section-heading';
import { JsonLd, personGraph } from '@/components/seo/json-ld';
import { buildMetadata } from '@/lib/seo';
import {
  getPosts,
  getProjects,
  getServices,
  getTestimonials,
} from '@/lib/queries';
import { getSiteSettings } from '@/lib/settings';
import { isLocale } from '@/lib/i18n/config';
import { siteUrl } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.home' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/',
  });
}

export default async function HomePage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) setRequestLocale(locale);

  const [services, featured, projects, posts, testimonials, site] = await Promise.all([
    getServices(locale),
    getProjects(locale, { featuredOnly: true, limit: 6 }),
    getProjects(locale, { limit: 6 }),
    getPosts(locale, { limit: 3 }),
    getTestimonials(locale),
    getSiteSettings(),
  ]);

  return (
    <>
      <JsonLd
        data={personGraph({
          name: site.ownerName || site.siteName,
          siteUrl: siteUrl(),
          description:
            site.tagline[locale] ?? site.tagline.en ?? 'Premium software development services',
        })}
      />
      <Hero />
      <Skills />
      <ServicesGrid services={services.slice(0, 6)} />
      <FeaturedProjects projects={featured.length > 0 ? featured : projects} />
      <Testimonials testimonials={testimonials.slice(0, 6)} />
      <LatestArticles posts={posts} />
      <CtaBand />

      <section id="contact" className="section border-t border-border/60" aria-labelledby="contact-title">
        <div className="container-x">
          <SectionHeading namespace="sections.contact" align="center" />
          <div className="mx-auto max-w-2xl">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
