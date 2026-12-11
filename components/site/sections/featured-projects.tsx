import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { ArrowRight, ExternalLink, Github } from 'lucide-react';
import { SectionHeading } from './section-heading';
import { EmptyState } from '@/components/ui/empty-state';
import { Badge } from '@/components/ui/badge';
import type { PublicProject } from '@/lib/queries';
import { Link } from '@/lib/i18n/navigation';
import { siteUrl } from '@/lib/utils';

/** Featured projects grid fed by published projects from the database. */
export async function FeaturedProjects({
  projects,
  showAllLink = true,
}: {
  projects: PublicProject[];
  showAllLink?: boolean;
}) {
  const t = await getTranslations('sections.projects');
  const tCommon = await getTranslations('common');

  return (
    <section className="section border-t border-border/60" aria-labelledby="projects-title">
      <div className="container-x">
        <SectionHeading
          namespace="sections.projects"
          action={
            showAllLink ? (
              <Link href="/projects" className="text-sm text-primary">
                {t('viewAll')}
                <ArrowRight className="h-4 w-4 rtl:hidden" aria-hidden="true" />
                <ArrowRight className="hidden h-4 w-4 -scale-x-100 rtl:block" aria-hidden="true" />
              </Link>
            ) : undefined
          }
        />

        {projects.length === 0 ? (
          <EmptyState
            title={tCommon('emptyProjectsTitle')}
            description={tCommon('emptyProjectsDescription')}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <article
                key={project.id}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <Link href={`/projects/${project.slug}`} className="block" aria-label={project.title}>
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
                      <div className="flex h-full items-center justify-center bg-accent-gradient opacity-90">
                        <span className="px-6 text-center font-mono text-sm text-white/90">
                          {project.title}
                        </span>
                      </div>
                    )}
                    {project.featured ? (
                      <span className="absolute end-3 top-3">
                        <Badge variant="accent">★</Badge>
                      </span>
                    ) : null}
                  </div>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="mb-2 text-lg font-semibold text-foreground">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="transition-colors hover:text-primary"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  {project.excerpt ? (
                    <p className="mb-4 line-clamp-3 text-sm leading-6 text-muted">
                      {project.excerpt}
                    </p>
                  ) : null}
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 4).map((tech) => (
                      <Badge key={tech} variant="muted">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-auto flex items-center gap-4 border-t border-border/60 pt-4 text-sm">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="font-medium text-primary transition-colors hover:text-primary-hover"
                    >
                      {t('details')}
                    </Link>
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-muted transition-colors hover:text-primary"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        {tCommon('liveDemo')}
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
                        {tCommon('sourceCode')}
                      </a>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
