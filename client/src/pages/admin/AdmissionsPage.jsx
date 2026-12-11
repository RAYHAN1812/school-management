import { ClipboardList } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, ConfirmDialog, Detail, EmptyState, Modal, PageHeader, Pagination, Spinner } from '../../components/common/ui';
import { TextAreaField } from '../../components/forms/fields';
import { useAsync } from '../../hooks/useAsync';
import { useToast } from '../../hooks/useAuth';
import { admissionService } from '../../services/admission.service';
import { getErrorMessage } from '../../utils/errors';
import { formatDate, formatDateTime } from '../../utils/format';

const STATUSES = [
  ['NEW', 'New', 'bg-sky-50 text-sky-700'],
  ['CONTACTED', 'Contacted', 'bg-amber-50 text-amber-700'],
  ['ACCEPTED', 'Accepted', 'bg-emerald-50 text-emerald-700'],
  ['REJECTED', 'Not admitted', 'bg-slate-100 text-slate-600'],
];
const statusMeta = (value) => STATUSES.find(([key]) => key === value) ?? STATUSES[0];

function StatusPill({ status }) {
  const [, label, tone] = statusMeta(status);
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${tone}`}>{label}</span>;
}

export default function AdmissionsPage() {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const { data, error, loading, reload } = useAsync(
    () => admissionService.list({ status, search: query || undefined, page, limit: 20 }),
    [status, query, page],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => setNotes(selected?.notes ?? ''), [selected]);

  async function update(id, payload, message) {
    setSaving(true);
    try {
      const updated = await admissionService.update(id, payload);
      toast.success(message);
      setSelected((current) => (current?.id === id ? updated : current));
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await admissionService.remove(deleting.id);
      toast.success('Application deleted.');
      setDeleting(null);
      setSelected(null);
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const counts = data?.meta?.counts ?? {};

  return (
    <>
      <PageHeader
        title="Admissions"
        description="Applications submitted through the admission form on the public homepage. Edit the form in Homepage editor → Admission form."
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATUSES.map(([key, label]) => (
          <button
            type="button"
            key={key}
            onClick={() => {
              setStatus(status === key ? '' : key);
              setPage(1);
            }}
            className={`rounded-xl border p-4 text-left transition ${status === key ? 'border-brand-600 bg-brand-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
            aria-pressed={status === key}
          >
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{counts[key] ?? 0}</p>
          </button>
        ))}
      </div>

      <Card bodyClassName="p-0">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <input
            type="search"
            className="input sm:w-80"
            placeholder="Search by student, guardian, phone or class"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search applications"
          />
          <select
            className="input sm:w-56"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {STATUSES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>

        {error ? (
          <div className="p-4">
            <Alert type="error" action={<Button size="sm" variant="secondary" onClick={reload}>Retry</Button>}>
              {getErrorMessage(error)}
            </Alert>
          </div>
        ) : loading && !data ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No applications"
            description={status || query ? 'Nothing matches these filters.' : 'Applications from the homepage admission form will appear here.'}
          />
        ) : (
          <>
            <div className="relative overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
                  <tr>
                    <th scope="col" className="px-5 py-3">Received</th>
                    <th scope="col" className="px-5 py-3">Student</th>
                    <th scope="col" className="px-5 py-3">Class</th>
                    <th scope="col" className="px-5 py-3">Guardian</th>
                    <th scope="col" className="px-5 py-3">Phone</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatDateTime(item.createdAt)}</td>
                      <td className="px-5 py-3 font-medium text-slate-900">{item.studentName}</td>
                      <td className="px-5 py-3 text-slate-700">{item.classApplied}</td>
                      <td className="px-5 py-3 text-slate-700">{item.guardianName}</td>
                      <td className="whitespace-nowrap px-5 py-3"><a className="text-brand-700 hover:underline" href={`tel:${item.guardianPhone}`}>{item.guardianPhone}</a></td>
                      <td className="px-5 py-3"><StatusPill status={item.status} /></td>
                      <td className="px-5 py-3 text-right"><Button size="sm" variant="secondary" onClick={() => setSelected(item)}>Open</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination meta={data.meta} onPageChange={setPage} />
          </>
        )}
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.studentName}
        description={selected ? `Applied for ${selected.classApplied} · received ${formatDateTime(selected.createdAt)} · ref ${selected.id.slice(-8).toUpperCase()}` : ''}
        size="lg"
        footer={selected && (
          <>
            <Button variant="danger" onClick={() => setDeleting(selected)}>Delete</Button>
            <Button variant="secondary" onClick={() => setSelected(null)}>Close</Button>
          </>
        )}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-slate-600">Status:</span>
              {STATUSES.map(([key, label]) => (
                <Button
                  key={key}
                  size="sm"
                  variant={selected.status === key ? 'primary' : 'secondary'}
                  disabled={saving}
                  onClick={() => selected.status !== key && update(selected.id, { status: key }, `Marked as ${label.toLowerCase()}.`)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Detail label="Date of birth" value={selected.dateOfBirth ? formatDate(selected.dateOfBirth) : '—'} />
              <Detail label="Gender" value={selected.gender || '—'} />
              <Detail label="Previous school" value={selected.previousSchool || '—'} />
              <Detail label="Guardian" value={`${selected.guardianName}${selected.relationship ? ` (${selected.relationship})` : ''}`} />
              <Detail label="Phone" value={selected.guardianPhone} />
              <Detail label="Email" value={selected.guardianEmail || '—'} />
              <Detail label="Address" value={selected.address || '—'} className="sm:col-span-2" />
              <Detail label="Message" value={selected.message || '—'} className="sm:col-span-2" />
            </div>
            <div>
              <TextAreaField label="Office notes (not visible to the applicant)" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              <Button className="mt-2" size="sm" loading={saving} disabled={notes === (selected.notes ?? '')} onClick={() => update(selected.id, { notes }, 'Notes saved.')}>
                Save notes
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this application?"
        message="The application and its notes are removed permanently."
        confirmLabel="Delete"
        loading={busy}
        onConfirm={remove}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
