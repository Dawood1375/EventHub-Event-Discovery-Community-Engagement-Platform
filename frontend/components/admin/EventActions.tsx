'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { updateEvent, deleteEvent } from '@/lib/api/events';
import { getCategories } from '@/lib/api/categories';
import { toIsoFromLocalPk } from '@/lib/utils';
import type { Category, EventItem } from '@/types';

/** Pakistan time (UTC+5) in the format a datetime-local input expects. */
const toLocalPk = (iso: string) => new Date(new Date(iso).getTime() + 5 * 3600 * 1000).toISOString().slice(0, 16);

export function EventActions({ event, token, onChange, onRemove }: {
  event: EventItem;
  token: string;
  onChange: (updated: EventItem) => void;
  onRemove: (id: number) => void;
}) {
  const [mode, setMode] = useState<'edit' | 'delete' | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ title: '', when: '', price: '', description: '', category: '' });

  function openEdit() {
    setForm({
      title: event.title,
      when: toLocalPk(event.date_time),
      price: String(event.ticket_price ?? 0),
      description: event.full_description || '',
      category: event.category?.documentId || '',
    });
    setMode('edit');
    getCategories().then((res) => setCategories(res.data)).catch(() => {});
  }

  async function save() {
    const [date, time] = form.when.split('T');
    if (form.title.trim().length < 3 || !time) throw new Error('Enter a title (3+ characters) and a date.');
    const res = await updateEvent(event.documentId!, {
      title: form.title.trim(),
      date_time: toIsoFromLocalPk(date, time),
      ticket_price: Number(form.price) || 0,
      full_description: form.description,
      short_description: form.description.slice(0, 255),
      ...(form.category ? { category: form.category } : {}),
    }, token);
    onChange({ ...event, ...res.data });
  }

  const field = (key: keyof typeof form, label: string, type: string) => (
    <label className="label block">
      {label}
      <input className="input mt-1" type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );

  return (
    <div className="flex justify-end gap-1">
      <button type="button" onClick={openEdit} aria-label={`Edit ${event.title}`} className="p-2 text-ink-faint hover:text-brand">
        <Pencil className="h-4 w-4" />
      </button>
      <button type="button" onClick={() => setMode('delete')} aria-label={`Delete ${event.title}`} className="p-2 text-ink-faint hover:text-danger">
        <Trash2 className="h-4 w-4" />
      </button>

      <ConfirmDialog open={mode === 'edit'} title="Edit event" confirmLabel="Save changes" onClose={() => setMode(null)} onConfirm={save}>
        <div className="max-h-[55vh] space-y-3 overflow-y-auto text-left">
          {field('title', 'Title', 'text')}
          {field('when', 'Date and time', 'datetime-local')}
          {field('price', 'Ticket price', 'number')}
          <label className="label block">
            Category
            <select className="input mt-1" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c.documentId} value={c.documentId}>{c.name}</option>)}
            </select>
          </label>
          <label className="label block">
            Description
            <textarea className="input mt-1" rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={mode === 'delete'}
        title="Delete this event?"
        confirmLabel="Delete event"
        danger
        onClose={() => setMode(null)}
        onConfirm={async () => {
          await deleteEvent(event.documentId!, token);
          onRemove(event.id);
        }}
      >
        <p>&quot;{event.title}&quot; and its registrations, bookmarks and reviews will be deleted. This cannot be undone.</p>
      </ConfirmDialog>
    </div>
  );
}
