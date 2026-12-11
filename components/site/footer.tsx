import { getTranslations } from 'next-intl/server';
import { Github, Linkedin, Twitter, Send, Mail, MapPin } from 'lucide-react';
import { Link } from '@/lib/i18n/navigation';
import { Logo } from '@/components/site/logo';
import { getSiteSettings } from '@/lib/settings';
import { getNavMenu } from '@/lib/menus';

/** Site footer driven by website settings + the FOOTER navigation menu. */
export async function Footer({ locale }: { locale: string }) {
  const [t, tNav, site, footerMenu] = await Promise.all([
    getTranslations({ locale, namespace: 'common' }),
    getTranslations({ locale, namespace: 'nav' }),
    getSiteSettings(),
    getNavMenu('FOOTER', locale),
  ]);

  const items =
    footerMenu ??
    [
      { href: '/', label: t('breadcrumbHome') },
      { href: '/about', label: 'about' },
      { href: '/services', label: 'services' },
      { href: '/projects', label: 'projects' },
      { href: '/blog', label: 'blog' },
      { href: '/contact', label: 'contact' },
    ].map((item) => ({ ...item, label: t(`nav.${item.label}`) as string }));

  const socials = [
    { href: site.socials.github, icon: Github, label: 'GitHub' },
    { href: site.socials.linkedin, icon: Linkedin, label: 'LinkedIn' },
    { href: site.socials.twitter, icon: Twitter, label: 'Twitter / X' },
    { href: site.socials.telegram, icon: Send, label: 'Telegram' },
  ].filter((social) => social.href);

  return (
    <footer className="border-t border-border bg-surface/50">
      <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo label={site.siteName} />
          <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
            {site.tagline[locale] ?? site.tagline.en}
          </p>
          <div className="mt-5 flex gap-2.5">
            {socials.map(({ href, icon: Icon, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-primary hover:text-primary"
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <nav aria-label="Footer">
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            {t('menu')}
          </h3>
          <ul className="space-y-2.5">
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-muted transition-colors hover:text-primary">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
            {t('getInTouch')}
          </h3>
          <ul className="space-y-3 text-sm text-muted">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <a href={`mailto:${site.email}`} className="transition-colors hover:text-primary">
                {site.email}
              </a>
            </li>
            {site.location[locale] || site.location.en ? (
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{site.location[locale] ?? site.location.en}</span>
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-muted sm:flex-row">
          <span>
            © {new Date().getFullYear()} {site.siteName}. {t('builtWith')}.
          </span>
          <div className="flex gap-5">
            <Link href="/privacy" className="transition-colors hover:text-primary">
              {tNav('privacy')}
            </Link>
            <Link href="/terms" className="transition-colors hover:text-primary">
              {tNav('terms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
