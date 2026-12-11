'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { CheckCircle2, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label, Select, Textarea } from '@/components/ui/field';
import { MediaField, type MediaValue } from './media-field';
import type { ActionResult } from '@/lib/action-result';
import { routing } from '@/lib/i18n/routing';
import { cn } from '@/lib/utils';

export type AdminField = {
  name: string;
  label: string;
  type:
    | 'text'
    | 'email'
    | 'url'
    | 'password'
    | 'textarea'
    | 'number'
    | 'checkbox'
    | 'select'
    | 'datetime'
    | 'slug'
    | 'tags'
    | 'media'
    | 'multiselect';
  required?: boolean;
  placeholder?: string;
  hint?: string;
  rows?: number;
  options?: { value: string; label: string }[];
};

export type FormSection = { title?: string; locale?: string; fields: AdminField[] };

type Values = Record<string, unknown>;

/**
 * Generic admin form driven by field definitions:
 * - sections with a `locale` render under per-locale tabs
 * - media fields carry { id, url } objects, mapped to the media id on submit
 * - server actions return ActionResult; field errors are shown inline
 */
export function AdminForm({
  sections,
  defaultValues,
  action,
  submitLabel = 'Save',
}: {
  sections: FormSection[];
  defaultValues: Values;
  action: (values: Values) => Promise<ActionResult>;
  submitLabel?: string;
}) {
  const router = useRouter();
  const localeSections = sections.filter((section) => section.locale);
  const plainSections = sections.filter((section) => !section.locale);
  const [activeLocale, setActiveLocale] = useState(localeSections[0]?.locale ?? '');
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFieldErrors, setServerFieldErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, unknown>>({ defaultValues: defaultValues as never });

  function fieldError(name: string): string | undefined {
    const local = (errors as Record<string, { message?: string } | undefined>)[name]?.message;
    return local ?? serverFieldErrors[name];
  }

  async function onSubmit(values: Values) {
    setServerError(null);
    setServerFieldErrors({});
    setSaved(false);

    // map media objects ({id, url}) to plain media ids
    const payload: Values = { ...values };
    for (const section of sections) {
      for (const field of section.fields) {
        if (field.type === 'media') {
          const value = payload[field.name] as MediaValue | string | undefined;
          payload[field.name] =
            value && typeof value === 'object' ? (value as MediaValue)?.id ?? '' : (value ?? '');
        }
      }
    }

    // drop locale tabs that are entirely empty so the zod schema only
    // receives the languages that actually have content
    const translations = payload.translations as
      | Record<string, Record<string, unknown>>
      | undefined;
    if (translations && typeof translations === 'object' && !Array.isArray(translations)) {
      const cleaned: Record<string, Record<string, unknown>> = {};
      for (const [locale, value] of Object.entries(translations)) {
        if (!value || typeof value !== 'object') continue;
        const hasContent = Object.values(value).some((field) =>
          typeof field === 'string'
            ? field.trim() !== ''
            : Array.isArray(field)
              ? field.length > 0
              : field !== undefined && field !== null
        );
        if (hasContent) cleaned[locale] = value;
      }
      payload.translations = cleaned;
    }

    const result = await action(payload);
    if (result.ok) {
      setSaved(true);
      router.refresh();
    } else {
      setServerError(result.error);
      setServerFieldErrors(result.fieldErrors ?? {});
    }
  }

  function renderField(field: AdminField) {
    const error = fieldError(field.name);

    if (field.type === 'media') {
      return (
        <div>
          <Label>{field.label}</Label>
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => (
              <MediaField value={(value as MediaValue) ?? null} onChange={onChange} />
            )}
          />
          {field.hint ? <p className="mt-1.5 text-xs text-muted">{field.hint}</p> : null}
        </div>
      );
    }

    if (field.type === 'checkbox') {
      return (
        <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-foreground">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-border accent-[rgb(var(--c-primary))]"
            {...register(field.name)}
          />
          {field.label}
        </label>
      );
    }

    if (field.type === 'tags') {
      return (
        <div>
          <Label htmlFor={field.name}>{field.label}</Label>
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => (
              <Input
                id={field.name}
                placeholder={field.placeholder}
                value={(value as string[] | undefined)?.join(', ') ?? ''}
                onChange={(event) =>
                  onChange(
                    event.target.value
                      .split(',')
                      .map((item) => item.trim())
                      .filter(Boolean)
                  )
                }
              />
            )}
          />
          {field.hint ? <p className="mt-1.5 text-xs text-muted">{field.hint}</p> : null}
          <FieldError>{error}</FieldError>
        </div>
      );
    }

    if (field.type === 'number') {
      return (
        <div>
          <Label htmlFor={field.name}>{field.label}</Label>
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => (
              <Input
                id={field.name}
                type="number"
                value={value === undefined || value === null ? '' : String(value)}
                onChange={(event) =>
                  onChange(event.target.value === '' ? undefined : Number(event.target.value))
                }
              />
            )}
          />
          <FieldError>{error}</FieldError>
        </div>
      );
    }

    if (field.type === 'multiselect') {
      return (
        <div>
          <Label>{field.label}</Label>
          <Controller
            control={control}
            name={field.name}
            render={({ field: { value, onChange } }) => {
              const selected = (value as string[] | undefined) ?? [];
              return (
                <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-border bg-background p-2.5">
                  {field.options?.length ? (
                    field.options.map((option) => {
                      const checked = selected.includes(option.value);
                      return (
                        <label
                          key={option.value}
                          className={cn(
                            'cursor-pointer rounded-full border px-3 py-1 text-xs transition-colors',
                            checked
                              ? 'border-primary bg-primary/10 text-primary'
                              : 'border-border text-muted hover:border-primary/50'
                          )}
                        >
                          <input
                            type="checkbox"
                            className="hidden"
                            checked={checked}
                            onChange={() =>
                              onChange(
                                checked
                                  ? selected.filter((v) => v !== option.value)
                                  : [...selected, option.value]
                              )
                            }
                          />
                          {option.label}
                        </label>
                      );
                    })
                  ) : (
                    <p className="text-xs text-muted">No options available yet.</p>
                  )}
                </div>
              );
            }}
          />
          <FieldError>{error}</FieldError>
        </div>
      );
    }

    if (field.type === 'textarea') {
      return (
        <div>
          <Label htmlFor={field.name}>{field.label}</Label>
          <Textarea
            id={field.name}
            rows={field.rows ?? 5}
            placeholder={field.placeholder}
            aria-invalid={!!error}
            {...register(field.name)}
          />
          {field.hint ? <p className="mt-1.5 text-xs text-muted">{field.hint}</p> : null}
          <FieldError>{error}</FieldError>
        </div>
      );
    }

    if (field.type === 'select') {
      return (
        <div>
          <Label htmlFor={field.name}>{field.label}</Label>
          <Select id={field.name} aria-invalid={!!error} {...register(field.name)}>
            {(field.options ?? []).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          <FieldError>{error}</FieldError>
        </div>
      );
    }

    const inputType =
      field.type === 'datetime'
        ? 'datetime-local'
        : field.type === 'slug'
          ? 'text'
          : field.type === 'url'
            ? 'url'
            : field.type;

    return (
      <div>
        <Label htmlFor={field.name}>{field.label}</Label>
        <Input
          id={field.name}
          type={inputType}
          placeholder={field.placeholder}
          dir={field.type === 'url' ? 'ltr' : undefined}
          aria-invalid={!!error}
          {...register(field.name)}
        />
        {field.hint ? <p className="mt-1.5 text-xs text-muted">{field.hint}</p> : null}
        <FieldError>{error}</FieldError>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {plainSections.map((section) => (
        <fieldset key={section.title ?? 'main'} className="space-y-5">
          {section.title ? (
            <legend className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted">
              {section.title}
            </legend>
          ) : null}
          {section.fields.map((field) => (
            <div key={field.name}>{renderField(field)}</div>
          ))}
        </fieldset>
      ))}

      {localeSections.length > 0 ? (
        <div>
          <div className="mb-4 flex gap-1 border-b border-border" role="tablist">
            {localeSections.map((section) => (
              <button
                key={section.locale}
                type="button"
                role="tab"
                aria-selected={activeLocale === section.locale}
                onClick={() => setActiveLocale(section.locale ?? '')}
                className={cn(
                  '-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors',
                  activeLocale === section.locale
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted hover:text-foreground'
                )}
              >
                {section.locale?.toUpperCase()}
              </button>
            ))}
          </div>
          {localeSections
            .filter((section) => section.locale === activeLocale)
            .map((section) => (
              <fieldset key={section.locale} className="grid gap-5 md:grid-cols-2">
                {section.fields.map((field) => (
                  <div
                    key={field.name}
                    className={cn(field.type === 'textarea' && 'md:col-span-2')}
                  >
                    {renderField({
                      ...field,
                      name: `translations.${section.locale}.${field.name}`,
                    })}
                  </div>
                ))}
              </fieldset>
            ))}
        </div>
      ) : null}

      {saved ? (
        <p className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500" role="status">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Saved successfully.
        </p>
      ) : null}

      {serverError ? (
        <p className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500" role="alert">
          <TriangleAlert className="h-4 w-4" aria-hidden="true" />
          {serverError}
        </p>
      ) : null}

      <div className="flex items-center gap-3 border-t border-border pt-6">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export { routing as formLocales };
