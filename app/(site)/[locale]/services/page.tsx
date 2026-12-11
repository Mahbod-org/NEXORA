import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/site/page-header';
import { ServicesGrid } from '@/components/site/sections/services-grid';
import { CtaBand } from '@/components/site/sections/cta';
import { EmptyState } from '@/components/ui/empty-state';
import { JsonLd } from '@/components/seo/json-ld';
import { buildMetadata } from '@/lib/seo';
import { getServices } from '@/lib/queries';
import { isLocale } from '@/lib/i18n/config';
import { siteUrl } from '@/lib/utils';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.services' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/services',
  });
}

export default async function ServicesPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) setRequestLocale(locale);
  const services = await getServices(locale);
  const t = await getTranslations({ locale, namespace: 'services' });

  return (
    <>
      <PageHeader namespace="services" />
      {services.length === 0 ? (
        <section className="section">
          <div className="container-x">
            <EmptyState title={t('emptyTitle')} description={t('emptyDescription')} />
          </div>
        </section>
      ) : (
        <ServicesGrid services={services} showAllLink={false} />
      )}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: services.map((service, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Service',
              name: service.title,
              description: service.description,
              url: `${siteUrl()}/${locale}/services`,
            },
          })),
        }}
      />
      <CtaBand />
    </>
  );
}
