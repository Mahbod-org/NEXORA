import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ArrowLeft, Calendar, ExternalLink, Github } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Markdown } from '@/components/site/markdown';
import { Breadcrumbs } from '@/components/site/breadcrumbs';
import { JsonLd, breadcrumbSchema } from '@/components/seo/json-ld';
import { buildMetadata } from '@/lib/seo';
import { getProjectBySlug, registerProjectView } from '@/lib/queries';
import { isLocale } from '@/lib/i18n/config';
import { Link } from '@/lib/i18n/navigation';
import { formatDate, siteUrl, truncate } from '@/lib/utils';

type PageProps = { params: { locale: string; slug: string } };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = params;
  const project = await getProjectBySlug(locale, slug);
  if (!project) {
    return buildMetadata({
      locale,
      title: 'Project',
      description: '',
      path: `/projects/${slug}`,
      noIndex: true,
    });
  }
  return buildMetadata({
    locale,
    title: project.title,
    description: project.excerpt ?? truncate(project.content.replace(/[#*`>-]/g, ''), 150),
    path: `/projects/${slug}`,
    type: 'article',
    image: project.coverUrl,
    publishedTime: project.createdAt.toISOString(),
  });
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { locale, slug } = params;
  if (!isLocale(locale)) setRequestLocale(locale);
  const project = await getProjectBySlug(locale, slug);
  if (!project) notFound();

  await registerProjectView(project.id, `/${locale}/projects/${slug}`, locale);

  const t = await getTranslations({ locale, namespace: 'common' });

  return (
    <article className="section">
      <div className="container-x max-w-4xl">
        <Breadcrumbs
          items={[
            { label: t('breadcrumbHome'), href: '/' },
            { label: t('projectsTitle' as never) as string, href: '/projects' },
            { label: project.title },
          ]}
        />

        <header className="mt-6">
          {project.category ? <Badge variant="accent">{project.category.name}</Badge> : null}
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {project.title}
          </h1>
          {project.excerpt ? (
            <p className="mt-4 text-lg leading-8 text-muted">{project.excerpt}</p>
          ) : null}
          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {formatDate(project.createdAt, locale)}
            </span>
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-primary transition-colors hover:text-primary-hover"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {t('liveDemo')}
              </a>
            ) : null}
            {project.repositoryUrl ? (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-primary transition-colors hover:text-primary-hover"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                {t('sourceCode')}
              </a>
            ) : null}
          </div>
        </header>

        {project.coverUrl ? (
          <div className="mt-8 overflow-hidden rounded-xl border border-border shadow-card">
            <div className="relative aspect-[16/8]">
              <Image
                src={project.coverUrl}
                alt={project.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 896px"
                className="object-cover"
              />
            </div>
          </div>
        ) : null}

        <div className="mt-10">
          <Markdown text={project.content} />
        </div>

        {project.technologies.length > 0 ? (
          <section className="mt-10 border-t border-border/60 pt-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-foreground">
              {t('technologies')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <Badge key={tech} variant="muted">
                  {tech}
                </Badge>
              ))}
            </div>
          </section>
        ) : null}

        {project.tags.length > 0 ? (
          <section className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-foreground">
              {t('tags')}
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <Badge key={tag.slug} variant="default">
                  #{tag.name}
                </Badge>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12 border-t border-border/60 pt-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
          >
            <ArrowLeft className="h-4 w-4 rtl:hidden" aria-hidden="true" />
            <ArrowLeft className="hidden h-4 w-4 -scale-x-100 rtl:block" aria-hidden="true" />
            {t('backToProjects')}
          </Link>
        </div>
      </div>

      <JsonLd
        data={breadcrumbSchema({
          siteUrl: siteUrl(),
          items: [
            { name: t('breadcrumbHome'), path: `/${locale}` },
            { name: 'Projects', path: `/${locale}/projects` },
            { name: project.title, path: `/${locale}/projects/${slug}` },
          ],
        })}
      />
    </article>
  );
}
