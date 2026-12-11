import { getTranslations } from 'next-intl/server';
import { cn } from '@/lib/utils';

/** Consistent section heading with an optional trailing action link. */
export async function SectionHeading({
  namespace,
  action,
  align = 'start',
}: {
  namespace: string;
  action?: React.ReactNode;
  align?: 'start' | 'center';
}) {
  const t = await getTranslations(namespace);
  return (
    <div
      className={cn(
        'mb-12 flex flex-wrap items-end gap-4',
        align === 'center' && 'flex-col items-center text-center'
      )}
    >
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {t('title')}
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted">{t('subtitle')}</p>
      </div>
      {action ? <div className="ms-auto">{action}</div> : null}
    </div>
  );
}
