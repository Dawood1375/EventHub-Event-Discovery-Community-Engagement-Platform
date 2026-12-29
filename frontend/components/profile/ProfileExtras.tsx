'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { apiFetch, strapiMediaUrl } from '@/lib/api/client';

type Notice = { ok: boolean; text: string } | null;

function Message({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return <p role="status" className={`text-sm ${notice.ok ? 'text-success' : 'text-danger'}`}>{notice.text}</p>;
}

export function ProfileExtras({ token, name }: { token: string; name: string }) {
  const [avatar, setAvatar] = useState<string | null>(null);
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null);
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [pwNotice, setPwNotice] = useState<Notice>(null);

  useEffect(() => {
    apiFetch<{ bio: string; avatarUrl: string | null }>('/users/me/profile', { token })
      .then((p) => {
        setBio(p.bio);
        setAvatar(p.avatarUrl);
        setLoading(false);
      })
      .catch((e) => setNotice({ ok: false, text: e.message }));
  }, [token]);

  useEffect(() => () => { if (pending) URL.revokeObjectURL(pending.url); }, [pending]);

  async function run(action: () => Promise<string>, set = setNotice) {
    setBusy(true);
    set(null);
    try {
      set({ ok: true, text: await action() });
    } catch (e) {
      set({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  const savePicture = () =>
    run(async () => {
      const body = new FormData();
      body.append('image', pending!.file);
      const res = await apiFetch<{ avatarUrl: string }>('/users/me/avatar', { method: 'POST', token, body, timeoutMs: 60000 });
      setAvatar(res.avatarUrl);
      setPending(null);
      return 'Picture saved.';
    });

  const saveBio = () =>
    run(async () => {
      await apiFetch('/users/me', { method: 'PUT', token, body: JSON.stringify({ full_name: name, bio }) });
      return 'About saved.';
    });

  function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    run(async () => {
      if (data.password.length < 8) throw new Error('New password needs at least 8 characters.');
      if (data.password !== data.passwordConfirmation) throw new Error('New passwords do not match.');
      await apiFetch('/auth/change-password', { method: 'POST', token, body: JSON.stringify(data) });
      form.reset();
      return 'Password changed.';
    }, setPwNotice);
  }

  if (loading && !notice) return <div className="card mt-6 h-80 animate-pulse bg-subtle" aria-label="Loading profile" />;

  const shown = pending?.url || (avatar ? strapiMediaUrl(avatar) : null);

  return (
    <>
      <div className="card mt-6 space-y-4 p-6 sm:p-7">
        <div className="flex items-center gap-4">
          {shown ? (
            <img src={shown} alt="Profile picture" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-subtle text-2xl font-semibold text-navy-900">
              {name.charAt(0).toUpperCase()}
            </span>
          )}
          <input
            id="avatar"
            type="file"
            aria-label="Choose profile picture"
            accept="image/jpeg,image/png,image/webp"
            className="min-w-0 text-sm text-ink-muted"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setPending({ file, url: URL.createObjectURL(file) });
            }}
          />
        </div>
        {pending && <button type="button" className="btn-primary" disabled={busy} onClick={savePicture}>Save picture</button>}
        <label htmlFor="bio" className="label">About</label>
        <textarea id="bio" className="input" rows={3} maxLength={500} value={bio} onChange={(e) => setBio(e.target.value)} />
        <button type="button" className="btn-primary" disabled={busy} onClick={saveBio}>Save about</button>
        <Message notice={notice} />
      </div>

      <form onSubmit={changePassword} className="card mt-6 space-y-4 p-6 sm:p-7">
        <h2 className="font-heading text-lg font-semibold text-navy-900">Change password</h2>
        {[['currentPassword', 'Current password'], ['password', 'New password'], ['passwordConfirmation', 'Confirm new password']].map(([id, label]) => (
          <div key={id}>
            <label htmlFor={id} className="label">{label}</label>
            <input id={id} name={id} type="password" required className="input" />
          </div>
        ))}
        <button type="submit" className="btn-primary" disabled={busy}>Change password</button>
        <Message notice={pwNotice} />
      </form>
    </>
  );
}
