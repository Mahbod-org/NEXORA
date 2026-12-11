import { getTranslations } from 'next-intl/server';
import { Compass, Home } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { buttonClasses } from '@/components/ui/button';

/** Custom localized 404 page for the [locale] tree. */
export default async function NotFound() {
  const t = await getTranslations('common');

  return (
    <section className="section">
      <div className="container-x flex flex-col items-center py-16 text-center">
        <div className="glow-dot top-[20%] h-40 w-40 bg-primary/25" aria-hidden="true" />
        <Compass className="relative mb-6 h-14 w-14 text-accent" aria-hidden="true" />
        <h1 className="relative text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          {t('notFoundTitle')}
        </h1>
        <p className="relative mt-4 max-w-md leading-7 text-muted">
          {t('notFoundDescription')}
        </p>
        <Link href="/" className={buttonClasses('primary', 'lg', 'relative mt-8')}>
          <Home className="h-4 w-4" aria-hidden="true" />
          {t('backHome')}
        </Link>
      </div>
    </section>
  );
}
