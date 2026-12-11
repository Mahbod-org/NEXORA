import { describe, expect, it } from 'vitest';
import {
  contactInput,
  CONTACT_MIN_FILL_MS,
} from '@/lib/validations/contact';
import { projectInput } from '@/lib/validations/content';
import { loginInput } from '@/lib/validations/auth';
import { slugSchema, passwordSchema } from '@/lib/validations/common';

const validContact = {
  name: 'Jane Doe',
  email: 'jane@example.com',
  subject: 'Project inquiry',
  message: 'I would like to discuss a web application for our team.',
  locale: 'en',
} as const;

describe('contactInput', () => {
  it('accepts a valid submission', () => {
    const result = contactInput.safeParse(validContact);
    expect(result.success).toBe(true);
  expect(CONTACT_MIN_FILL_MS).toBeGreaterThan(0);
  });

  it('rejects an invalid email', () => {
    const result = contactInput.safeParse({ ...validContact, email: 'not-anemail' });
    expect(result.success).toBe(false);
  });

  it('rejects a filled honeypot', () => {
    const result = contactInput.safeParse({ ...validContact, website: 'spam.com' });
    expect(result.success).toBe(false);
  });

  it('rejects a too short message', () => {
    const result = contactInput.safeParse({ ...validContact, message: 'hi' });
    expect(result.success).toBe(false);
  });

  it('rejects unknown locales', () => {
    const result = contactInput.safeParse({ ...validContact, locale: 'de' });
    expect(result.success).toBe(false);
  });
});

describe('projectInput', () => {
  const validProject = {
    slug: 'my-project',
    status: 'DRAFT',
    featured: false,
    sortOrder: 0,
    technologies: ['React'],
    categoryId: '',
    tagIds: [],
    coverImageId: null,
    translations: {
      en: { title: 'Demo', content: 'Body of the project' },
    },
  };

  it('accepts a project with a single translation', () => {
    expect(projectInput.safeParse(validProject).success).toBe(true);
  });

  it('rejects projects without any translation', () => {
    const result = projectInput.safeParse({ ...validProject, translations: {} });
    expect(result.success).toBe(false);
  });

  it('rejects invalid slugs', () => {
    const result = projectInput.safeParse({
      ...validProject,
      slug: 'Not A slug!',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid live urls', () => {
    const result = projectInput.safeParse({ ...validProject, liveUrl: 'example.com' });
    expect(result.success).toBe(false);
  });
});

describe('loginInput', () => {
  it('accepts email and password', () => {
    expect(loginInput.safeParse({ email: 'a@b.co', password: 'x'.repeat(12) }).success).toBe(true);
  });

  it('rejects malformed emails', () => {
    expect(loginInput.safeParse({ email: 'abc', password: 'x' }).success).toBe(false);
  });
});

describe('slugSchema', () => {
  it.each(['hello', 'hello-world-2'])('accepts %s', (slug) => {
    expect(slugSchema.safeParse(slug).success).toBe(true);
  });

  it.each(['Hello', 'hello world', 'hello_world', ''])('rejects %s', (slug) => {
    expect(slugSchema.safeParse(slug).success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('requires length and mix', () => {
    expect(passwordSchema.safeParse('goodpass123').success).toBe(true);
    expect(passwordSchema.safeParse('short1').success).toBe(false);
    expect(passwordSchema.safeParse('longenoughwithoutdigits').success).toBe(false);
  });
});
