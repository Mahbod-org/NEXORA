import { getTranslations } from 'next-intl/server';
import { Code2, Database, Server, Bot } from 'lucide-react';
import { SectionHeading } from './section-heading';

const GROUPS = [
  {
    key: 'frontend',
    icon: Code2,
    items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    key: 'backend',
    icon: Server,
    items: ['Node.js', 'Python', 'FastAPI', 'REST & GraphQL', 'Auth & security'],
  },
  {
    key: 'database',
    icon: Database,
    items: ['PostgreSQL', 'Prisma', 'Redis', 'Docker', 'CI/CD'],
  },
  {
    key: 'automation',
    icon: Bot,
    items: ['Telegram Bot API', 'aiogram', 'Webhooks', 'Background jobs'],
  },
] as const;

/** Technology stack section — static, localized labels from the catalogs. */
export async function Skills() {
  const t = await getTranslations('skills');

  return (
    <section className="section border-t border-border/60" aria-labelledby="skills-title">
      <div className="container-x">
        <SectionHeading namespace="skills" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.key}
                className="group rounded-xl border border-border bg-surface p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-accent/10 text-accent transition-transform duration-300 group-hover:scale-110">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mb-3 font-semibold text-foreground">{t(group.key)}</h3>
                <ul className="space-y-1.5 text-sm text-muted">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
