import { getTranslations } from 'next-intl/server';
import { Breadcrumbs, type Crumb } from '@/components/site/breadcrumbs';

/** Shared sub-page header: breadcrumb trail + title + subtitle. */
export async function PageHeader({
  namespace,
  crumbs,
}: {
  namespace: string;
  crumbs?: Crumb[];
}) {
  const t = await getTranslations(namespace);
  const tCommon = await getTranslations('common');

  const allCrumbs: Crumb[] = [
    { label: tCommon('breadcrumbHome'), href: '/' },
    ...(crumbs ?? [{ label: t('title'), href: undefined }]),
  ];

  return (
    <header className="border-b border-border/60 bg-surface/40">
      <div className="container-x py-12 md:py-16">
        <Breadcrumbs items={allCrumbs} />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {t('title')}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{t('subtitle')}</p>
      </div>
    </header>
  );
}
