'use client';

import { useState, type FormEvent } from 'react';
import { useSession } from 'next-auth/react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { ProfileExtras } from '@/components/profile/ProfileExtras';
import { getInitials } from '@/lib/utils';
import { updateMyName } from '@/lib/api/users';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { FieldError, fieldProps } from '@/components/ui/FieldError';
import { hasErrors, validateProfile } from '@/lib/validation';

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const token = (session as { strapiToken?: string } | null)?.strapiToken;
  const [name, setName] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [nameError, setNameError] = useState<string | undefined>();

  if (status === 'loading') return <PageSkeleton variant="form" label="Loading profile" className="page-container max-w-2xl py-10" />;

  const currentName = session?.user?.name || 'User';
  const value = name ?? currentName;
  const appRole = (session?.user as { appRole?: string } | undefined)?.appRole;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!token || saving) return;
    setMsg(null);
    const found = validateProfile({ fullName: value });
    setNameError(found.fullName);
    if (hasErrors(found)) {
      document.getElementById('fullName')?.focus();
      return;
    }
    setSaving(true);
    try {
      const res = await updateMyName(value.trim(), token);
      await update({ name: res.full_name });
      setName(null);
      setMsg({ ok: true, text: 'Your profile has been updated.' });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message || 'Could not save changes.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-container max-w-2xl py-8 sm:py-12">
      <h1 className="font-heading text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">Profile settings</h1>

      <div className="card mt-6 p-6 sm:p-7">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cta text-lg font-semibold text-cta-ink">
            {getInitials(currentName)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-lg font-semibold text-navy-900">{currentName}</p>
            <p className="truncate text-sm text-ink-muted">{session?.user?.email}</p>
            {appRole === 'admin' && <span className="badge mt-1 bg-brand-light text-brand">Administrator</span>}
          </div>
        </div>

        <form onSubmit={handleSave} noValidate className="mt-8 space-y-5" aria-busy={saving}>
          <div>
            <label htmlFor="fullName" className="label">Full name</label>
            <input
              {...fieldProps('fullName', nameError)}
              className="input"
              value={value}
              onChange={(e) => { setName(e.target.value); setNameError(undefined); setMsg(null); }}
              maxLength={100}
              disabled={saving}
            />
            <FieldError id="fullName" error={nameError} />
          </div>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" className="input" value={session?.user?.email ?? ''} disabled />
            <p className="mt-1.5 text-xs text-ink-faint">Email can&apos;t be changed in this version.</p>
          </div>

          {msg && (
            <p role="status" className={`flex items-center gap-2 rounded-control px-3 py-2 text-sm ${msg.ok ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger'}`}>
              {msg.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />} {msg.text}
            </p>
          )}

          <button type="submit" disabled={saving || value.trim() === currentName} className="btn-primary w-full sm:w-auto">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Changes
          </button>
        </form>
      </div>

      {token && <ProfileExtras token={token} name={currentName} />}
    </div>
  );
}
