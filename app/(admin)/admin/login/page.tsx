'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginInput, type LoginInput } from '@/lib/validations/auth';
import { loginAction } from './actions';
import { Logo } from '@/components/site/logo';
import { Button } from '@/components/ui/button';
import { FieldError, Input, Label } from '@/components/ui/field';

/** Secure administrator sign-in page. */
function AdminLoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginInput),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(values: LoginInput) {
    setPending(true);
    setError(null);
    const result = await loginAction({ ...values, email: values.email.toLowerCase() });
    if (result.ok) {
      const next = searchParams.get('next');
      router.replace(next && next.startsWith('/admin') ? next : '/admin');
    } else {
      setError(result.error);
      setPending(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4">
      <div className="tech-grid absolute inset-0 opacity-50" aria-hidden="true" />
      <div className="glow-dot start-[20%] top-[-60px] h-56 w-56" aria-hidden="true" />

      <div className="glass relative w-full max-w-sm rounded-2xl p-8 shadow-glow">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo />
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Administrator access
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="username"
              dir="ltr"
              placeholder="admin@example.com"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
            <FieldError>{errors.email?.message}</FieldError>
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••••"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <FieldError>{errors.password?.message}</FieldError>
          </div>

          {error ? (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500" role="alert">
              <Lock className="me-1 inline h-3.5 w-3.5" aria-hidden="true" />
              {error}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={pending}>
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {pending ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Protected area. Login attempts are rate limited and logged.
        </p>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginPageInner />
    </Suspense>
  );
}
