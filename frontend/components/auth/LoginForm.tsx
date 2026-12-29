'use client';

import { useRef, useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, Loader2, Info } from 'lucide-react';
import { FieldError, FormAlert, fieldProps } from '@/components/ui/FieldError';
import { safeCallbackUrl } from '@/lib/session';
import { hasErrors, validateLogin, type FieldErrors } from '@/lib/validation';

type Field = 'email' | 'password';

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get('callbackUrl'));
  const expired = searchParams.get('expired') === '1';

  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false); // synchronous guard against double-clicks / Enter-spam

  function update(field: Field, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    // Clear the message for this field as soon as the user starts correcting it.
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
    if (formError) setFormError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting.current) return;
    setFormError(null);

    const found = validateLogin(values);
    setErrors(found);
    if (hasErrors(found)) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    submitting.current = true;
    setLoading(true);
    let navigating = false;
    try {
      const res = await signIn('strapi-login', {
        identifier: values.email.trim().toLowerCase(),
        password: values.password,
        redirect: false,
      });

      if (!res || res.error) {
        const msg = !res ? 'Cannot reach the server. Please try again.' : res.error === 'CredentialsSignin' ? 'Invalid email or password.' : res.error;
        setFormError(msg); // the email is kept; only the password is cleared
        setValues((v) => ({ ...v, password: '' }));
        return;
      }

      // Success: the session cookie is set. Keep the button disabled while we navigate.
      navigating = true;
      router.replace(callbackUrl);
      router.refresh();
    } catch {
      setFormError('Something went wrong while signing in. Please try again.');
    } finally {
      if (!navigating) {
        submitting.current = false;
        setLoading(false);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-busy={loading}>
      {expired && !formError && (
        <div role="status" className="flex items-start gap-2.5 rounded-control border border-warning-bg bg-warning-bg px-3.5 py-3 text-sm text-warning">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Your session has expired. Please log in again.
        </div>
      )}
      <FormAlert message={formError} />

      <div>
        <label htmlFor="email" className="label">
          Email address
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input
            {...fieldProps('email', errors.email)}
            type="email"
            autoComplete="email"
            required
            disabled={loading}
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            className="input pl-10"
            placeholder="you@example.com"
          />
        </div>
        <FieldError id="email" error={errors.email} />
      </div>

      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input
            {...fieldProps('password', errors.password)}
            type="password"
            autoComplete="current-password"
            required
            disabled={loading}
            value={values.password}
            onChange={(e) => update('password', e.target.value)}
            className="input pl-10"
            placeholder="••••••••"
          />
        </div>
        <FieldError id="password" error={errors.password} />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {loading ? 'Signing in...' : 'Sign In'}
      </button>

    </form>
  );
}
