'use client';

import { useRef, useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { User, Mail, Lock, Loader2, CheckCircle2 } from 'lucide-react';
import { FieldError, FormAlert, fieldProps } from '@/components/ui/FieldError';
import { hasErrors, validateRegister, PASSWORD_MIN, type FieldErrors } from '@/lib/validation';

type Field = 'fullName' | 'email' | 'password' | 'confirmPassword';

export function RegisterForm() {
  const router = useRouter();

  const [values, setValues] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const submitting = useRef(false);

  function update(field: Field, value: string) {
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
    if (formError) setFormError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting.current) return;
    setFormError(null);

    const found = validateRegister(values);
    setErrors(found);
    if (hasErrors(found)) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    submitting.current = true;
    setLoading(true);
    let navigating = false;
    try {
      const res = await signIn('strapi-register', {
        full_name: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        redirect: false,
      });

      if (!res || res.error) {
        const msg = !res ? 'Cannot reach the server. Please try again.' : res.error === 'CredentialsSignin' ? 'Could not create your account. Please try again.' : res.error ?? 'Could not create your account. Please try again.';
        // Duplicate e-mail belongs on the e-mail field; everything else is a form-level error.
        if (/already exists/i.test(msg)) setErrors({ email: msg });
        else setFormError(msg);
        return; // entered values are kept
      }

      // Registration also signs the user in (session cookie set) -> go straight to the dashboard.
      navigating = true;
      setSuccess(true);
      router.replace('/dashboard');
      router.refresh();
    } catch {
      setFormError('Something went wrong while creating your account. Please try again.');
    } finally {
      if (!navigating) {
        submitting.current = false;
        setLoading(false);
      }
    }
  }

  if (success) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-control border border-success-bg bg-success-bg px-6 py-8 text-center">
        <CheckCircle2 className="h-8 w-8 text-success" aria-hidden="true" />
        <p className="font-medium text-navy-900">Account created! Redirecting you to your dashboard...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5" aria-busy={loading}>
      <FormAlert message={formError} />

      <div>
        <label htmlFor="fullName" className="label">
          Full name
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input
            {...fieldProps('fullName', errors.fullName)}
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            disabled={loading}
            value={values.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            className="input pl-10"
            placeholder="Ali Hassan"
          />
        </div>
        <FieldError id="fullName" error={errors.fullName} />
      </div>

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
            autoComplete="new-password"
            required
            disabled={loading}
            value={values.password}
            onChange={(e) => update('password', e.target.value)}
            className="input pl-10"
            placeholder={`At least ${PASSWORD_MIN} characters`}
          />
        </div>
        {!errors.password && <p className="mt-1.5 text-xs text-ink-faint">Use at least {PASSWORD_MIN} characters, with a letter and a number.</p>}
        <FieldError id="password" error={errors.password} />
      </div>

      <div>
        <label htmlFor="confirmPassword" className="label">
          Confirm password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input
            {...fieldProps('confirmPassword', errors.confirmPassword)}
            type="password"
            autoComplete="new-password"
            required
            disabled={loading}
            value={values.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            className="input pl-10"
            placeholder="••••••••"
          />
        </div>
        <FieldError id="confirmPassword" error={errors.confirmPassword} />
      </div>

      <button type="submit" disabled={loading} className="btn-primary w-full">
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {loading ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  );
}
