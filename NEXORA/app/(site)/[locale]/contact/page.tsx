import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Mail, MapPin } from 'lucide-react';
import { PageHeader } from '@/components/site/page-header';
import { ContactForm } from '@/components/site/sections/contact-form';
import { buildMetadata } from '@/lib/seo';
import { getSiteSettings } from '@/lib/settings';
import { isLocale } from '@/lib/i18n/config';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.contact' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/contact',
  });
}

export default async function ContactPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) setRequestLocale(locale);
  const site = await getSiteSettings();

  return (
    <>
      <PageHeader namespace="sections.contact" />
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <ContactForm />
          <aside className="space-y-5">
            <div className="glass rounded-xl p-6">
              <h2 className="mb-4 font-semibold text-foreground">Contact</h2>
              <ul className="space-y-3.5 text-sm text-muted">
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  <a
                    href={`mailto:${site.email}`}
                    className="transition-colors hover:text-primary"
                  >
                    {site.email}
                  </a>
                </li>
                {site.location[locale] || site.location.en ? (
                  <li className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <span>{site.location[locale] ?? site.location.en}</span>
                  </li>
                ) : null}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
