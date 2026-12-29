'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { ShieldCheck, Shield, Ban, CheckCircle } from 'lucide-react';
import { Users } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { ErrorState } from '@/components/ui/ErrorState';
import { getAllUsers, updateUserRole, blockUser } from '@/lib/api/users';
import { getInitials } from '@/lib/utils';
import type { PublicUser } from '@/types';

export default function AdminUsersPage() {
  const { data: session, status } = useSession();
  const token = (session as any)?.strapiToken as string | undefined;
  const currentUserId = (session?.user as any)?.id;

  const [users, setUsers] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pending, setPending] = useState<{ kind: 'role' | 'block'; user: PublicUser } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;
    getAllUsers(token)
      .then(setUsers)
      .catch((e) => setLoadError((e as Error).message || "We couldn't load the users."))
      .finally(() => setLoading(false));
  }, [status, token]);

  // Role changes and blocking affect someone else's access, so both ask for confirmation first.
  const handleToggleRole = (user: PublicUser) => setPending({ kind: 'role', user });
  const handleToggleBlock = (user: PublicUser) => setPending({ kind: 'block', user });

  async function runPending() {
    if (!token || !pending) return;
    const { kind, user } = pending;
    setBusyId(user.id);
    const patch: any = kind === 'role'
      ? { app_role: user.app_role === 'admin' ? 'registered' : 'admin' }
      : { blocked: !(user as any).blocked };
    const apply = (next: PublicUser) => setUsers((prev) => prev.map((u) => (u.id === user.id ? next : u)));
    apply({ ...user, ...patch }); // optimistic
    try {
      if (kind === 'role') await updateUserRole(user.id, patch.app_role, token);
      else await blockUser(user.id, patch.blocked, token);
    } catch (err) {
      apply(user); // roll back; the dialog shows the error
      throw err;
    } finally {
      setBusyId(null);
    }
  }

  const needle = query.trim().toLowerCase();
  const shown = users.filter((u) => `${u.full_name} ${u.username} ${u.email}`.toLowerCase().includes(needle));

  if (loading || status === 'loading') return <PageSkeleton variant="table" label="Loading users" />;
  if (loadError) return <ErrorState message={loadError} onRetry={() => location.reload()} />;

  const target = pending?.user;
  const dialogTitle =
    pending?.kind === 'role'
      ? target?.app_role === 'admin' ? 'Revoke admin access?' : 'Make this user an admin?'
      : (target as any)?.blocked ? 'Unblock this user?' : 'Block this user?';
  const dialogText =
    pending?.kind === 'role'
      ? target?.app_role === 'admin'
        ? `${target?.full_name || target?.username} will lose access to the admin panel.`
        : `${target?.full_name || target?.username} will be able to approve events, manage users and categories.`
      : (target as any)?.blocked
        ? `${target?.full_name || target?.username} will be able to log in again.`
        : `${target?.full_name || target?.username} will no longer be able to log in or use the site.`;

  return (
    <div>
      <h1 className="mb-6 font-heading text-2xl font-semibold tracking-tight text-navy-900">Manage users</h1>

      <ConfirmDialog
        open={!!pending}
        title={dialogTitle}
        confirmLabel="Confirm"
        danger={pending?.kind === 'block' && !(target as any)?.blocked}
        onClose={() => setPending(null)}
        onConfirm={runPending}
      >
        <p>{dialogText}</p>
      </ConfirmDialog>

      <input type="search" className="input mb-4 max-w-sm" aria-label="Search users" placeholder="Search name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
      {users.length > 0 && shown.length === 0 && <p className="mb-4 text-sm text-ink-muted">No user matches &quot;{query}&quot;.</p>}
      {users.length === 0 && <EmptyState icon={Users} title="No users yet" description="People appear here after they register." />}

      <ul className="space-y-3 md:hidden">
        {shown.map((user) => {
          const isSelf = String(user.id) === currentUserId;
          const blocked = (user as any).blocked;
          return (
            <li key={user.id} className="card p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-light text-xs font-bold text-brand">
                  {getInitials(user.full_name || user.username)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-navy-900">{user.full_name || user.username}</p>
                  <p className="truncate text-xs text-ink-muted">{user.email}</p>
                </div>
                <span className={`badge ${user.app_role === 'admin' ? 'bg-brand-light text-brand' : 'bg-subtle text-ink-muted'}`}>{user.app_role}</span>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => handleToggleRole(user)} disabled={busyId === user.id || isSelf} className="btn btn-sm flex-1 gap-1 bg-bg text-ink-muted hover:bg-border">
                  {user.app_role === 'admin' ? <Shield className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  {user.app_role === 'admin' ? 'Revoke admin' : 'Make admin'}
                </button>
                <button onClick={() => handleToggleBlock(user)} disabled={busyId === user.id || isSelf} className="btn btn-sm flex-1 gap-1 bg-danger-bg text-danger hover:opacity-80">
                  {blocked ? <CheckCircle className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                  {blocked ? 'Unblock' : 'Block'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead className="border-b border-border bg-subtle/50 text-[12px] font-medium text-ink-muted">
            <tr>
              <th className="px-4 py-2.5 font-medium">User</th>
              <th className="px-4 py-2.5 font-medium">Email</th>
              <th className="px-4 py-2.5 font-medium">Role</th>
              <th className="px-4 py-2.5 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shown.map((user) => (
              <tr key={user.id} className="border-b border-border last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-light text-xs font-bold text-brand">
                      {getInitials(user.full_name || user.username)}
                    </span>
                    <span className="font-medium text-navy-900">{user.full_name || user.username}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-ink-muted">{user.email}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${user.app_role === 'admin' ? 'bg-brand-light text-brand' : 'bg-subtle text-ink-muted'}`}>
                    {user.app_role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleToggleRole(user)}
                      disabled={busyId === user.id || String(user.id) === currentUserId}
                      title={String(user.id) === currentUserId ? "You can't change your own role" : undefined}
                      className="flex items-center gap-1 rounded-control bg-bg px-3 py-1.5 text-xs font-semibold text-ink-muted hover:bg-border disabled:opacity-40"
                    >
                      {user.app_role === 'admin' ? <Shield className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                      {user.app_role === 'admin' ? 'Revoke admin' : 'Make admin'}
                    </button>
                    <button
                      onClick={() => handleToggleBlock(user)}
                      disabled={busyId === user.id || String(user.id) === currentUserId}
                      className="flex items-center gap-1 rounded-control bg-danger-bg px-3 py-1.5 text-xs font-semibold text-danger hover:opacity-80 disabled:opacity-40"
                    >
                      {(user as any).blocked ? <CheckCircle className="h-3.5 w-3.5" /> : <Ban className="h-3.5 w-3.5" />}
                      {(user as any).blocked ? 'Unblock' : 'Block'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
