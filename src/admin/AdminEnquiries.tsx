import { useMemo, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { AdminShell } from './AdminShell';
import { useStore } from '../store/useStore';
import { Modal, useToast } from '../components/overlays';
import { dbMessage } from '../lib/errors';
import type { EnquiryStatus } from '../data/types';

export const AdminEnquiries = () => {
  const { enquiries, updateEnquiry, deleteEnquiry } = useStore();
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (error) {
      toast(dbMessage(error));
    }
  };

  const list = useMemo(
    () => (statusFilter === 'all' ? enquiries : enquiries.filter((e) => e.status === statusFilter)),
    [enquiries, statusFilter]
  );

  const exportCsv = () => {
    const head = ['Name', 'Phone', 'Email', 'Country', 'Interest', 'Budget', 'Message', 'Property', 'Status', 'Date'];
    const rows = enquiries.map((e) =>
      [e.name, e.phone, e.email ?? '', e.country ?? '', e.interest, e.budget ?? '', e.message ?? '', e.propertyRef ?? '', e.status, new Date(e.createdAt).toLocaleString('en-IN')]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob([[head.join(','), ...rows].join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sg-infra-enquiries.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast('Enquiries exported as CSV.');
  };

  return (
    <AdminShell title="Enquiries">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | EnquiryStatus)} className="input-field w-full sm:max-w-[190px]" aria-label="Filter by status">
          <option value="all">All Statuses</option>
          <option>New</option>
          <option>Contacted</option>
          <option>Closed</option>
        </select>
        <button
          onClick={exportCsv}
          className="flex items-center gap-2 border border-stone-dark px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-charcoal-soft hover:border-gold hover:text-gold-dim sm:ml-auto"
        >
          <Download size={14} strokeWidth={1.25} /> Download CSV
        </button>
      </div>

      <div className="space-y-3 md:hidden">
        {list.map((e) => (
          <article key={e.id} className="border border-stone-dark bg-white/60 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{e.name}</p>
                <p className="break-words text-[12px] text-charcoal-soft">{e.phone}{e.email ? ` · ${e.email}` : ''}</p>
              </div>
              <button onClick={() => setConfirmDelete(e.id)} aria-label={`Delete enquiry from ${e.name}`} className="shrink-0 p-2 text-charcoal-soft hover:text-red-700">
                <Trash2 size={15} strokeWidth={1.25} />
              </button>
            </div>
            <p className="mt-3 text-[13px] text-charcoal">{e.interest}{e.budget ? ` · ${e.budget}` : ''}</p>
            {e.message && <p className="mt-2 text-[13px] leading-relaxed text-charcoal-soft">{e.message}</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-charcoal-soft">{new Date(e.createdAt).toLocaleDateString('en-IN')}</p>
              <select
                value={e.status}
                onChange={(ev) => void run(() => updateEnquiry(e.id, { status: ev.target.value as EnquiryStatus }))}
                className="border border-stone-dark bg-white px-2 py-1.5 text-[12px]"
                aria-label={`Status for ${e.name}`}
              >
                <option>New</option>
                <option>Contacted</option>
                <option>Closed</option>
              </select>
            </div>
          </article>
        ))}
        {list.length === 0 && <p className="border border-stone-dark px-4 py-10 text-center text-[14px] text-charcoal-soft">No enquiries yet.</p>}
      </div>

      <div className="hidden overflow-x-auto border border-stone-dark bg-white/60 md:block">
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-stone-dark text-[10px] uppercase tracking-[0.14em] text-charcoal-soft">
              <th className="px-4 py-3.5">Contact</th>
              <th className="px-4 py-3.5">Interest</th>
              <th className="px-4 py-3.5">Message</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone">
            {list.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-3.5">
                  <p className="font-semibold text-ink">{e.name}</p>
                  <p className="text-[12px] text-charcoal-soft">{e.phone}{e.email ? ` · ${e.email}` : ''}</p>
                  {e.country && <p className="text-[12px] text-charcoal-soft/70">{e.country}</p>}
                </td>
                <td className="px-4 py-3.5 text-charcoal-soft">
                  {e.interest}
                  {e.budget && <><br /><span className="text-[12px]">{e.budget}</span></>}
                  {e.propertyRef && <><br /><span className="text-[12px] text-gold-dim">Ref: {e.propertyRef}</span></>}
                </td>
                <td className="max-w-[260px] px-4 py-3.5 text-charcoal-soft">{e.message || '—'}</td>
                <td className="px-4 py-3.5 text-charcoal-soft">{new Date(e.createdAt).toLocaleDateString('en-IN')}</td>
                <td className="px-4 py-3.5">
                  <select
                    value={e.status}
                    onChange={(ev) => void run(() => updateEnquiry(e.id, { status: ev.target.value as EnquiryStatus }))}
                    className="border border-stone-dark bg-white px-2 py-1.5 text-[12px]"
                    aria-label={`Status for ${e.name}`}
                  >
                    <option>New</option>
                    <option>Contacted</option>
                    <option>Closed</option>
                  </select>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button onClick={() => setConfirmDelete(e.id)} aria-label={`Delete enquiry from ${e.name}`} className="p-2 text-charcoal-soft hover:text-red-700">
                    <Trash2 size={15} strokeWidth={1.25} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="px-4 py-10 text-center text-[14px] text-charcoal-soft">No enquiries yet.</p>}
      </div>

      <Modal
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        title="Delete this enquiry?"
        footer={
          <>
            <button onClick={() => setConfirmDelete(null)} className="border border-stone-dark px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-charcoal-soft hover:border-ink hover:text-ink">
              Cancel
            </button>
            <button
              onClick={() => {
                if (!confirmDelete) return;
                const id = confirmDelete;
                void (async () => {
                  try {
                    await deleteEnquiry(id);
                    toast('Enquiry deleted.');
                    setConfirmDelete(null);
                  } catch (error) {
                    toast(dbMessage(error));
                  }
                })();
              }}
              className="bg-red-700 px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-red-800"
            >
              Delete
            </button>
          </>
        }
      >
        <p className="text-[14px] text-charcoal-soft">This permanently removes the enquiry from the database.</p>
      </Modal>
    </AdminShell>
  );
};
