import { notFound } from 'next/navigation';

/**
 * Catch-all inside [locale]: every unknown localized route renders the
 * custom 404 page from app/(site)/[locale]/not-found.tsx.
 */
export default function CatchAllPage() {
  notFound();
}
