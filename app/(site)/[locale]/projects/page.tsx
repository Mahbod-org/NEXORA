import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExternalLink, Github } from 'lucide-react';
import { PageHeader } from '@/components/site/page-header';
import { EmptyState } from '@/components/ui/empty-state';
import { Badge } from '@/components/ui/badge';
import { buildMetadata } from '@/lib/seo';
import { getProjects } from '@/lib/queries';
import { isLocale } from '@/lib/i18n/config';
import { Link } from '@/lib/i18n/navigation';

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  const t = await getTranslations({ locale, namespace: 'seo.projects' });
  return buildMetadata({
    locale,
    title: t('title'),
    description: t('description'),
    path: '/projects',
  });
}

export default async function ProjectsPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale)) setRequestLocale(locale);
  const [projects, t] = await Promise.all([
    getProjects(locale),
    getTranslations({ locale, namespace: 'projects' }),
  ]);

  return (
    <>
      <PageHeader namespace="projects" />
      <section className="section">
        <div className="container-x">
          {projects.length === 0 ? (
            <EmptyState title={t('emptyTitle')} description={t('emptyDescription')} />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                >
                  <Link href={`/projects/${project.slug}`} aria-label={project.title}>
                    <div className="relative aspect-[16/10] overflow-hidden bg-elevated">
                      {project.coverUrl ? (
                        <Image
                          src={project.coverUrl}
                          alt={project.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-accent-gradient p-5 text-center font-mono text-sm text-white/90">
                          {project.title}
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="mb-2 text-lg font-semibold text-foreground">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="transition-colors hover:text-primary"
                      >
                        {project.title}
                      </Link>
                    </h2>
                    {project.excerpt ? (
                      <p className="mb-4 line-clamp-3 text-sm leading-6 text-muted">
                        {project.excerpt}
                      </p>
                    ) : null}
                    <div className="mb-4 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 5).map((tech) => (
                        <Badge key={tech} variant="muted">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                    <div className="mt-auto flex items-center gap-4 border-t border-border/60 pt-4 text-sm">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-muted transition-colors hover:text-primary"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          Live
                        </a>
                      ) : null}
                      {project.repositoryUrl ? (
                        <a
                          href={project.repositoryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-muted transition-colors hover:text-primary"
                        >
                          <Github className="h-3.5 w-3.5" aria-hidden="true" />
                          Code
                        </a>
                      ) : null}
                      <Link
                        href={`/projects/${project.slug}`}
                        className="ms-auto font-medium text-primary transition-colors hover:text-primary-hover"
                      >
                        {t('overview')} →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
