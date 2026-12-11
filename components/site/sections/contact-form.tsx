'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocale, useTranslations } from 'next-intl';
import { CheckCircle2, Send } from 'lucide-react';
import { submitContact } from '@/lib/actions/contact';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label, Textarea } from '@/components/ui/field';

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
};

/**
 * Real contact form: client-side rules are fully localized; the server
 * action re-validates with zod, rate limits and persists to PostgreSQL.
 */
export function ContactForm() {
  const t = useTranslations('sections.contact');
  const locale = useLocale();
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [startedAt] = useState(() => String(Date.now()));

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>();

  async function onValid(values: FormValues) {
    setStatus('sending');
    setErrorCode(null);
    const result = await submitContact({ ...values, locale, startedAt });
    if (result.ok) {
      setStatus('success');
      reset();
    } else {
      setStatus('error');
      setErrorCode(result.error);
    }
  }

  if (status === 'success') {
    return (
      <div className="glass rounded-xl p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-emerald-500" aria-hidden="true" />
        <h3 className="text-lg font-semibold text-foreground">{t('successTitle')}</h3>
        <p className="mt-2 text-sm leading-7 text-muted">{t('successDescription')}</p>
        <Button variant="secondary" className="mt-6" onClick={() => setStatus('idle')}>
          {t('another')}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-name">{t('name')}</Label>
          <Input
            id="contact-name"
            autoComplete="name"
            placeholder={t('placeholderName')}
            aria-invalid={!!errors.name}
            {...register('name', {
              required: t('errorRequired'),
              minLength: { value: 2, message: t('errorMin') },
            })}
          />
          <FieldError>{errors.name?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="contact-email">{t('email')}</Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            dir="ltr"
            placeholder={t('placeholderEmail')}
            aria-invalid={!!errors.email}
            {...register('email', {
              required: t('errorRequired'),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: t('errorEmail'),
              },
            })}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
      </div>

      <div>
        <Label htmlFor="contact-subject">{t('subject')}</Label>
        <Input
          id="contact-subject"
          placeholder={t('placeholderSubject')}
          aria-invalid={!!errors.subject}
          {...register('subject', {
            required: t('errorRequired'),
            minLength: { value: 3, message: t('errorMin') },
          })}
        />
        <FieldError>{errors.subject?.message}</FieldError>
      </div>

      <div>
        <Label htmlFor="contact-message">{t('message')}</Label>
        <Textarea
          id="contact-message"
          rows={6}
          placeholder={t('placeholderMessage')}
          aria-invalid={!!errors.message}
          {...register('message', {
            required: t('errorRequired'),
            minLength: { value: 10, message: t('errorMin') },
          })}
        />
        <FieldError>{errors.message?.message}</FieldError>
      </div>

      {/* honeypot - hidden from humans, attractive to bots */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>

      {status === 'error' ? (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500" role="alert">
          {errorCode === 'rate_limited' ? t('errorRateLimited') : t('errorGeneric')}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={status === 'sending'}>
          {status === 'sending' ? t('submitting') : t('submit')}
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
        <p className="text-xs text-muted">{t('privacyNote')}</p>
      </div>
    </form>
  );
}
