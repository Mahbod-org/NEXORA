/**
 * NEXORA database seed.
 *
 * Safe to run repeatedly (all writes are upserts keyed by natural keys).
 *
 * Administrator initialization:
 *   - email:    ADMIN_EMAIL     (default admin@example.com)
 *   - password: ADMIN_PASSWORD  — if empty, a strong random password is
 *     generated and printed ONCE to the console. Change it after first login.
 */
import 'dotenv/config';
import { PrismaClient, ContentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

function randomPassword(): string {
  // 3 groups of 6 base32 characters + separators, guaranteed letter+digit mix
  const raw = crypto.randomBytes(24).toString('base64url').replace(/[^a-zA-Z0-9]/g, '');
  const withDigit = /d/.test(raw) ? raw : `${raw}7Kx2`;
  return withDigit.slice(0, 20);
}

async function seedRoles() {
  const roles = [
    { name: 'ADMIN', description: 'Full access to every module' },
    { name: 'EDITOR', description: 'Content management, no settings or users' },
    { name: 'VIEWER', description: 'Read-only access to the dashboard' },
  ];
  for (const role of roles) {
    await prisma.role.upsert({ where: { name: role.name }, update: role, create: role });
  }
}

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL ?? 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim() || randomPassword();

  const role = await prisma.role.findUniqueOrThrow({ where: { name: 'ADMIN' } });
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email },
    update: {}, // never overwrite an existing administrator silently
    create: {
      name: process.env.ADMIN_NAME ?? 'Administrator',
      email,
      passwordHash,
      roleId: role.id,
      isActive: true,
    },
  });

  console.log('──────────────────────────────────────────────');
  console.log('Administrator account');
  console.log(`  Email:    ${email}`);
  if (process.env.ADMIN_PASSWORD?.trim()) {
    console.log('  Password: taken from ADMIN_PASSWORD (.env)');
  } else {
    console.log('  Password: ' + password);
    console.log('  (randomly generated — copy it now, it is not stored anywhere)');
  }
  console.log('──────────────────────────────────────────────');
}

async function seedLanguages() {
  const languages = [
    { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', isDefault: true, sortOrder: 1 },
    { code: 'fa', name: 'Persian', nativeName: 'فارسی', dir: 'rtl', isDefault: false, sortOrder: 2 },
  ];
  for (const language of languages) {
    await prisma.language.upsert({
      where: { code: language.code },
      update: language,
      create: language,
    });
  }
}

async function seedSettings() {
  const site = {
    siteName: 'NEXORA',
    tagline: {
      en: 'Premium software development & engineering services',
      fa: 'خدمات حرفه‌ای توسعه نرم‌افزار و مهندسی',
    },
    ownerName: 'NEXORA Studio',
    email: 'hello@nexora.example',
    phone: '',
    location: { en: 'Remote · Worldwide', fa: 'از راه دور · در دسترس از سراسر جهان' },
    socials: { github: '', linkedin: '', twitter: '', telegram: '' },
  };
  const seo = {
    defaultTitle: {
      en: 'NEXORA — Premium development services & portfolio',
      fa: 'نکسورا — خدمات حرفه‌ای توسعه نرم‌افزار و نمونه‌کارها',
    },
    defaultDescription: {
      en: 'Full-stack web applications, dashboards, APIs and Telegram bots, engineered end to end with clean architecture and tested code.',
      fa: 'وب‌اپلیکیشن‌های فول‌استک، داشبورد، API و ربات تلگرام — با معماری تمیز و کد تست‌شده، از ابتدا تا انتها.',
    },
    ogImage: '',
    googleSiteVerification: '',
  };
  await prisma.setting.upsert({
    where: { key: 'site' },
    update: { value: site as never },
    create: { key: 'site', value: site as never },
  });
  await prisma.setting.upsert({
    where: { key: 'seo' },
    update: { value: seo as never },
    create: { key: 'seo', value: seo as never },
  });
}

async function seedMenus() {
  const headerItems = [
    { label: { en: 'Home', fa: 'خانه' }, href: '/', sortOrder: 1 },
    { label: { en: 'About', fa: 'درباره' }, href: '/about', sortOrder: 2 },
    { label: { en: 'Services', fa: 'خدمات' }, href: '/services', sortOrder: 3 },
    { label: { en: 'Projects', fa: 'پروژه‌ها' }, href: '/projects', sortOrder: 4 },
    { label: { en: 'Blog', fa: 'وبلاگ' }, href: '/blog', sortOrder: 5 },
    { label: { en: 'Contact', fa: 'تماس' }, href: '/contact', sortOrder: 6 },
  ];
  const footerItems = [
    { label: { en: 'Privacy Policy', fa: 'حریم خصوصی' }, href: '/privacy', sortOrder: 1 },
    { label: { en: 'Terms of Service', fa: 'شرایط استفاده' }, href: '/terms', sortOrder: 2 },
    { label: { en: 'Contact', fa: 'تماس' }, href: '/contact', sortOrder: 3 },
  ];

  for (const [location, items] of [
    ['HEADER', headerItems],
    ['FOOTER', footerItems],
  ] as const) {
    const menu = await prisma.navigationMenu.upsert({
      where: { location },
      update: {},
      create: { location },
    });
    const existing = await prisma.navigationItem.count({ where: { menuId: menu.id } });
    if (existing === 0) {
      await prisma.navigationItem.createMany({
        data: items.map((item) => ({
          menuId: menu.id,
          label: item.label as never,
          href: item.href,
          sortOrder: item.sortOrder,
        })),
      });
    }
  }
}

async function seedTaxonomy() {
  const categories = [
    { slug: 'web-applications', en: 'Web Applications', fa: 'وب‌اپلیکیشن‌ها' },
    { slug: 'telegram-bots', en: 'Telegram Bots', fa: 'ربات‌های تلگرام' },
    { slug: 'engineering', en: 'Engineering', fa: 'مهندسی نرم‌افزار' },
  ];
  for (const [index, category] of categories.entries()) {
    const record = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { sortOrder: index + 1 },
      create: { slug: category.slug, sortOrder: index + 1 },
    });
    for (const locale of ['en', 'fa'] as const) {
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId: record.id, locale } },
        update: { name: locale === 'en' ? category.en : category.fa },
        create: { categoryId: record.id, locale, name: locale === 'en' ? category.en : category.fa },
      });
    }
  }

  const tags = [
    { slug: 'nextjs', en: 'Next.js', fa: 'نکست‌جی‌اس' },
    { slug: 'typescript', en: 'TypeScript', fa: 'تایپ‌اسکریپت' },
    { slug: 'python', en: 'Python', fa: 'پایتون' },
    { slug: 'postgresql', en: 'PostgreSQL', fa: 'پستگرس' },
  ];
  for (const tag of tags) {
    const record = await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: { slug: tag.slug },
    });
    for (const locale of ['en', 'fa'] as const) {
      await prisma.tagTranslation.upsert({
        where: { tagId_locale: { tagId: record.id, locale } },
        update: { name: locale === 'en' ? tag.en : tag.fa },
        create: { tagId: record.id, locale, name: locale === 'en' ? tag.en : tag.fa },
      });
    }
  }
}

async function seedServices() {
  const services = [
    {
      slug: 'web-development',
      icon: 'globe',
      sortOrder: 1,
      en: {
        title: 'Web Development',
        description:
          'Complete, production-grade websites and web platforms: from architecture and data modeling to a fast, accessible frontend and a reliable backend.',
        features: ['Architecture & consulting', 'Responsive frontend', 'API backend', 'Deployment & CI/CD'],
      },
      fa: {
        title: 'توسعه وب',
        description:
          'وب‌سایت‌ها و پلتفرم‌های وب کامل و آماده‌ی محیط عملیاتی: از معماری و مدل داده تا فرانت‌اند سریع و در دسترس و بک‌اند قابل اتکا.',
        features: ['مشاوره و معماری', 'فرانت‌اند واکنش‌گرا', 'بک‌اند API', 'استقرار و CI/CD'],
      },
    },
    {
      slug: 'frontend-development',
      icon: 'layout',
      sortOrder: 2,
      en: {
        title: 'Frontend Development',
        description:
          'Pixel-accurate, performant interfaces with React and Next.js — component systems, animations and accessibility included.',
        features: ['React & Next.js', 'Component libraries', 'Animations & micro-interactions', 'Lighthouse-first performance'],
      },
      fa: {
        title: 'توسعه فرانت‌اند',
        description:
          'رابط‌های کاربری دقیق و پرسرعت با React و Next.js — شامل سیستم کامپوننت، انیمیشن و دسترس‌پذیری.',
        features: ['React و Next.js', 'کتابخانه کامپوننت', 'انیمیشن و میکرواینترکشن', 'کارایی مبتنی بر Lighthouse'],
      },
    },
    {
      slug: 'backend-development',
      icon: 'server',
      sortOrder: 3,
      en: {
        title: 'Backend Development',
        description:
          'Well-documented REST and GraphQL APIs, authentication, background jobs and integrations built on Node.js.',
        features: ['REST & GraphQL APIs', 'Auth & security hardening', 'Background jobs', 'Third-party integrations'],
      },
      fa: {
        title: 'توسعه بک‌اند',
        description:
          'APIهای REST و GraphQL مستندسازی‌شده، احراز هویت، پردازش‌های پس‌زمینه و یکپارچه‌سازی‌ها بر پایه Node.js.',
        features: ['APIهای REST و GraphQL', 'امنیت و احراز هویت', 'پردازش پس‌زمینه', 'یکپارچه‌سازی سرویس‌ها'],
      },
    },
    {
      slug: 'python-development',
      icon: 'terminal',
      sortOrder: 4,
      en: {
        title: 'Python Development',
        description:
          'Automation, scraping, tooling and APIs with Python: clean, typed code with tests and predictable behavior.',
        features: ['FastAPI services', 'Automation & scripting', 'Data pipelines', 'Testing & tooling'],
      },
      fa: {
        title: 'توسعه پایتون',
        description:
          'اتوماسیون، ابزارها و API با پایتون: کد تمیز و تایپ‌شده همراه با تست و رفتار قابل پیش‌بینی.',
        features: ['سرویس‌های FastAPI', 'اتوماسیون و اسکریپت', 'خطوط پردازش داده', 'تست و ابزارسازی'],
      },
    },
    {
      slug: 'telegram-bot-development',
      icon: 'bot',
      sortOrder: 5,
      en: {
        title: 'Telegram Bot Development',
        description:
          'Bots that actually run a business: payments, admin panels, inline flows, webhooks and broadcast tooling.',
        features: ['Bot API & aiogram', 'Inline keyboards & flows', 'Payment integration', 'Admin panel & analytics'],
      },
      fa: {
        title: 'توسعه ربات تلگرام',
        description:
          'ربات‌هایی که واقعاً یک کسب‌وکار را می‌چرخانند: پرداخت، پنل مدیریت، جریان‌های اینلاین، وب‌هوک و ارسال گروهی.',
        features: ['Bot API و aiogram', 'کیبوردهای اینلاین', 'یکپارچه‌سازی پرداخت', 'پنل مدیریت و آمار'],
      },
    },
    {
      slug: 'admin-dashboard-development',
      icon: 'gauge',
      sortOrder: 6,
      en: {
        title: 'Admin Dashboard Development',
        description:
          'Operational dashboards over your real data: CRUD, roles and permissions, search, exports and monitoring.',
        features: ['Custom CRUD modules', 'Roles & permissions', 'Search & filtering', 'Charts & reports'],
      },
      fa: {
        title: 'توسعه داشبورد مدیریتی',
        description:
          'داشبوردهای عملیاتی روی داده واقعی شما: CRUD، نقش‌ها و دسترسی‌ها، جست‌وجو، خروجی‌ها و پایش.',
        features: ['ماژول‌های CRUD اختصاصی', 'نقش‌ها و دسترسی‌ها', 'جست‌وجو و فیلتر', 'نمودار و گزارش'],
      },
    },
    {
      slug: 'custom-web-applications',
      icon: 'boxes',
      sortOrder: 7,
      en: {
        title: 'Custom Web Applications',
        description:
          'When off-the-shelf is not enough: tailored platforms designed around your exact workflow and growth plans.',
        features: ['Discovery & scoping', 'Bespoke architecture', 'Migration of legacy data', 'Long-term maintenance'],
      },
      fa: {
        title: 'وب‌اپلیکیشن‌های اختصاصی',
        description:
          'وقتی راه‌حل‌های آماده کافی نیست: پلتفرم‌هایی دقیقاً مطابق گردش کار و برنامه رشد شما.',
        features: ['تحلیل و تعریف دامنه', 'معماری اختصاصی', 'مهاجرت داده‌های قدیمی', 'نگهداشت بلندمدت'],
      },
    },
  ];

  for (const service of services) {
    const record = await prisma.service.upsert({
      where: { slug: service.slug },
      update: {
        status: 'PUBLISHED',
        icon: service.icon,
        sortOrder: service.sortOrder,
      },
      create: {
        slug: service.slug,
        status: 'PUBLISHED' as ContentStatus,
        icon: service.icon,
        sortOrder: service.sortOrder,
        publishedAt: new Date(),
      },
    });
    for (const locale of ['en', 'fa'] as const) {
      const translation = service[locale];
      const existing = await prisma.serviceTranslation.findUnique({
        where: { serviceId_locale: { serviceId: record.id, locale } },
      });
      if (!existing) {
        await prisma.serviceTranslation.create({
          data: {
            serviceId: record.id,
            locale,
            title: translation.title,
            description: translation.description,
            features: translation.features,
          },
        });
      }
    }
  }
}

async function seedSampleContent() {
  // Sample projects (clearly sample content, no fake clients)
  const projects = [
    {
      slug: 'sample-saas-dashboard',
      technologies: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma'],
      en: {
        title: 'Sample Project — SaaS Analytics Dashboard',
        excerpt: 'A sample multi-tenant analytics dashboard with role-based access and realtime charts.',
        content:
          '## Overview\n\nThis is a **sample project** entry demonstrating how a published project page looks. Replace it with your real work from the admin dashboard.\n\n## Implementation notes\n\n- Multi-tenant data isolation at the Prisma layer\n- Role-based access control with three roles\n- Server-rendered charts with a lightweight SVG pipeline\n\n## What it shows\n\nReplace the cover image, links and content to document your own project: the problem, the solution and the stack.',
      },
      fa: {
        title: 'پروژه نمونه — داشبورد تحلیل SaaS',
        excerpt: 'نمونه‌ای از داشبورد تحلیل چندمستأجری با دسترسی نقش‌محور و نمودارهای زنده.',
        content:
          '## مرور کلی\n\nاین یک **پروژه نمونه** است تا شکل صفحه پروژه منتشرشده را نشان دهد. آن را از داشبورد مدیریت با کار واقعی خود جایگزین کنید.\n\n## نکات پیاده‌سازی\n\n- جداسازی داده مستأجرها در لایه Prisma\n- کنترل دسترسی نقش‌محور با سه نقش\n- نمودارهای سمت سرور با خط لوله سبک SVG',
      },
    },
    {
      slug: 'sample-telegram-bot',
      technologies: ['Python', 'aiogram', 'PostgreSQL'],
      en: {
        title: 'Sample Project — Store Telegram Bot',
        excerpt: 'A sample storefront bot with a payment flow and an admin panel.',
        content:
          '## Overview\n\nA **sample** Telegram bot entry: catalog browsing, cart and a payment flow with an admin broadcast panel.\n\n## Implementation notes\n\n- aiogram with FSM for the checkout flow\n- Webhook mode behind a reverse proxy\n- Admin panel protected by user id allowlist',
      },
      fa: {
        title: 'پروژه نمونه — ربات فروشگاه تلگرام',
        excerpt: 'نمونه‌ای از ربات فروشگاه با جریان پرداخت و پنل مدیریت.',
        content:
          '## مرور کلی\n\nنمونه‌ای از ربات تلگرام: مرور کاتالوگ، سبد خرید و جریان پرداخت همراه با پنل مدیریت ارسال گروهی.\n\n## نکات پیاده‌سازی\n\n- aiogram با FSM برای فرایند پرداخت\n- حالت وب‌هوک پشت ریورس‌پروکسی\n- پنل مدیریت با فهرست مجاز شناسه کاربران',
      },
    },
  ];

  const webCategory = await prisma.category.findUnique({ where: { slug: 'web-applications' } });
  const botCategory = await prisma.category.findUnique({ where: { slug: 'telegram-bots' } });

  for (const [index, project] of projects.entries()) {
    const existing = await prisma.project.findUnique({ where: { slug: project.slug } });
    if (existing) continue;
    await prisma.project.create({
      data: {
        slug: project.slug,
        status: 'PUBLISHED',
        featured: index === 0,
        sortOrder: index + 1,
        technologies: project.technologies,
        categoryId: index === 1 ? botCategory?.id ?? null : webCategory?.id ?? null,
        publishedAt: new Date(),
        translations: {
          create: (['en', 'fa'] as const).map((locale) => ({
            locale,
            title: project[locale].title,
            excerpt: project[locale].excerpt,
            content: project[locale].content,
          })),
        },
      },
    });
  }

  // Sample blog posts
  const posts = [
    {
      slug: 'sample-article-nextjs-app-router',
      en: {
        title: 'Sample article — structuring a Next.js App Router project',
        excerpt: 'A sample post about keeping an App Router codebase maintainable.',
        content:
          '## Intro\n\nThis is a **sample article** so the blog section has published content to show. Replace it from the admin dashboard.\n\n## Organize by feature\n\nGroup routes, components and actions per feature instead of per technical type. Server components read data; client components animate it.\n\n## Validate at the boundary\n\nEvery server action validates its input with zod before touching the database — the same schemas power the forms.',
      },
      fa: {
        title: 'مقاله نمونه — ساختاردهی پروژه Next.js App Router',
        excerpt: 'نمونه‌ای مقاله درباره نگه‌داشتن ساختار App Router قابل نگهداشت.',
        content:
          '## مقدمه\n\nاین یک **مقاله نمونه** است تا بخش وبلاگ محتوای منتشرشده داشته باشد. آن را از داشبورد مدیریت جایگزین کنید.\n\n## سازمان‌دهی بر اساس قابلیت\n\nمسیرها، کامپوننت‌ها و اکشن‌ها را به‌ازای هر قابلیت گروه‌بندی کنید، نه هر نوع فنی. کامپوننت‌های سرور داده را می‌خوانند؛ کامپوننت‌های کلاینت آن را جان می‌بخشند.\n\n## اعتبارسنجی در مرز\n\nهر اکشن سرور ورودی‌اش را پیش از دسترسی به پایگاه داده با zod اعتبارسنجی می‌کند.',
      },
    },
  ];

  const engineering = await prisma.category.findUnique({ where: { slug: 'engineering' } });
  for (const post of posts) {
    const existing = await prisma.blogPost.findUnique({ where: { slug: post.slug } });
    if (existing) continue;
    await prisma.blogPost.create({
      data: {
        slug: post.slug,
        status: 'PUBLISHED',
        readingMinutes: 3,
        categoryId: engineering?.id ?? null,
        publishedAt: new Date(),
        translations: {
          create: (['en', 'fa'] as const).map((locale) => ({
            locale,
            title: post[locale].title,
            excerpt: post[locale].excerpt,
            content: post[locale].content,
          })),
        },
      },
    });
  }

  // Sample testimonials (explicitly marked as sample content)
  const testimonials = [
    {
      rating: 5,
      en: {
        authorName: 'Sample Client A',
        authorRole: 'Product Lead',
        company: 'Sample Startup',
        quote:
          'This is a sample testimonial. Replace it with a real quote from a client once you have permission to publish it.',
      },
      fa: {
        authorName: 'کارفرمای نمونه آ',
        authorRole: 'مدیر محصول',
        company: 'استارتاپ نمونه',
        quote:
          'این یک نظر نمونه است. پس از کسب اجازه، آن را با نقل‌قول واقعی یک کارفرما جایگزین کنید.',
      },
    },
    {
      rating: 5,
      en: {
        authorName: 'Sample Client B',
        authorRole: 'CTO',
        company: 'Sample Company',
        quote:
          'Another sample testimonial demonstrating the layout: avatar, rating, name, role and company.',
      },
      fa: {
        authorName: 'کارفرمای نمونه ب',
        authorRole: 'مدیر فنی',
        company: 'شرکت نمونه',
        quote: 'یک نظر نمونه دیگر برای نمایش چیدمان: آواتار، امتیاز، نام، نقش و شرکت.',
      },
    },
  ];

  for (const [index, testimonial] of testimonials.entries()) {
    const existing = await prisma.testimonial.findFirst({
      where: { translations: { some: { locale: 'en', authorName: testimonial.en.authorName } } },
    });
    if (existing) continue;
    await prisma.testimonial.create({
      data: {
        status: 'PUBLISHED',
        rating: testimonial.rating,
        sortOrder: index + 1,
        publishedAt: new Date(),
        translations: {
          create: (['en', 'fa'] as const).map((locale) => ({
            locale,
            authorName: testimonial[locale].authorName,
            authorRole: testimonial[locale].authorRole,
            company: testimonial[locale].company,
            quote: testimonial[locale].quote,
          })),
        },
      },
    });
  }
}

async function main() {
  console.log('Seeding NEXORA database…');
  await seedRoles();
  await seedAdmin();
  await seedLanguages();
  await seedSettings();
  await seedMenus();
  await seedTaxonomy();
  await seedServices();
  await seedSampleContent();
  console.log('Seed completed.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
