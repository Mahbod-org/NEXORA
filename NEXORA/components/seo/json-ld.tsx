/**
 * Render a JSON-LD structured data block.
 * The payload must be a plain, serializable object.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe in a script tag: </script> is escaped below
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}

/** Person + WebSite graph, rendered on the homepage. */
export function personGraph(opts: {
  name: string;
  siteUrl: string;
  description: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${opts.siteUrl}/#person`,
        name: opts.name,
        url: opts.siteUrl,
        description: opts.description,
        knowsAbout: [
          'Web Development',
          'TypeScript',
          'Next.js',
          'Node.js',
          'Python',
          'PostgreSQL',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${opts.siteUrl}/#website`,
        url: opts.siteUrl,
        name: 'NEXORA',
        publisher: { '@id': `${opts.siteUrl}/#person` },
        inLanguage: ['en', 'fa'],
      },
    ],
  };
}

/** Article (blog post) structured data. */
export function articleSchema(opts: {
  siteUrl: string;
  url: string;
  title: string;
  description: string;
  publishedAt: string;
  modifiedAt: string;
  authorName: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: opts.title,
    description: opts.description,
    datePublished: opts.publishedAt,
    dateModified: opts.modifiedAt,
    inLanguage: ['en', 'fa'],
    mainEntityOfPage: opts.url,
    author: { '@type': 'Person', name: opts.authorName },
    publisher: { '@id': `${opts.siteUrl}/#person` },
  };
}

/** BreadcrumbList structured data. */
export function breadcrumbSchema(opts: {
  siteUrl: string;
  items: { name: string; path: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: opts.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${opts.siteUrl}${item.path}`,
    })),
  };
}
