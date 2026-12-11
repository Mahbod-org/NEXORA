import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PageHeader } from '@/components/site/page-header';
import { buildMetadata } from '@/lib/seo';
import { isLocale } from '@/lib/i18n/config';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.terms' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/terms',
  });
}

export default async function TermsPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'terms' });
  const sections = t.raw('sections') as { title: string; body: string }[];

  return (
    <>
      <PageHeader namespace="terms" crumbs={[{ label: t('title') }]} />
      <section className="section">
        <div className="container-x max-w-3xl">
          <p className="mb-8 text-sm text-muted">{t('updated')}</p>
          <div className="space-y-9">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-3 text-xl font-semibold text-foreground">{section.title}</h2>
                <p className="leading-8 text-muted">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
