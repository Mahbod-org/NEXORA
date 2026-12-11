'use client';

import { useTranslations } from 'next-intl';

/** Small client helper so the skip-link label can use translations. */
export function SkipLink() {
  const t = useTranslations('common');
  return <>{t('skipToContent')}</>;
}
