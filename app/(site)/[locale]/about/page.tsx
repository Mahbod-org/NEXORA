import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Compass, GitBranch, ShieldCheck, UserCheck } from 'lucide-react';
import { PageHeader } from '@/components/site/page-header';
import { CtaBand } from '@/components/site/sections/cta';
import { buildMetadata } from '@/lib/seo';
import { isLocale } from '@/lib/i18n/config';

const VALUE_ICONS = [Compass, UserCheck, ShieldCheck, GitBranch];

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.about' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/about',
  });
}

export default async function AboutPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });

  const paragraphs = t.raw('paragraphs') as string[];
  const values = t.raw('values') as { title: string; description: string }[];
  const stack = t.raw('stack') as { label: string; value: string }[];

  return (
    <>
      <PageHeader namespace="about" />
      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{t('introTitle')}</h2>
            <p className="mt-4 text-lg leading-8 text-muted">{t('intro')}</p>
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 24)} className="mt-4 leading-8 text-muted">
                {paragraph}
              </p>
            ))}
          </div>
          <aside className="glass h-fit rounded-xl p-6">
            <h3 className="mb-4 font-semibold text-foreground">{t('stackTitle')}</h3>
            <dl className="space-y-3.5">
              {stack.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs uppercase tracking-wider text-muted">{item.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">{item.value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className="section border-t border-border/60">
        <div className="container-x">
          <h2 className="mb-10 text-center text-2xl font-bold text-foreground md:text-3xl">
            {t('valuesTitle')}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = VALUE_ICONS[index % VALUE_ICONS.length];
              return (
                <div
                  key={value.title}
                  className="rounded-xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mb-2 font-semibold text-foreground">{value.title}</h3>
                  <p className="text-sm leading-6 text-muted">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
