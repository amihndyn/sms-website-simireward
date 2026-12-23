import { useMemo, useState } from 'react';
import { Check, Plus, Search, X } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import type { TransactionStatus } from '../../types/simrap';
import { formatDateID } from '../../utils/format';

interface TransactionsViewProps {
  type: 'reward' | 'punishment';
  onOpenNew: (type: 'reward' | 'punishment') => void;
  onSelectStudent: (studentId: string) => void;
}

const STATUS_TABS: Array<'Semua' | TransactionStatus> = [
  'Semua',
  'Menunggu',
  'Disetujui',
  'Ditolak',
  'Dibatalkan',
];

export function TransactionsView({ type, onOpenNew, onSelectStudent }: TransactionsViewProps) {
  const { state, getStudentById, verifyTransaction } = useSimrap();
  const [statusFilter, setStatusFilter] = useState<'Semua' | TransactionStatus>('Semua');
  const [search, setSearch] = useState('');

  const typeItems = useMemo(
    () => state.transactions.filter((t) => t.type === type),
    [state.transactions, type],
  );

  const pendingCount = useMemo(
    () => typeItems.filter((t) => t.status === 'Menunggu').length,
    [typeItems],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return typeItems.filter((t) => {
      if (statusFilter !== 'Semua' && t.status !== statusFilter) return false;
      const stu = getStudentById(t.studentId);
      if (
        q &&
        !`${stu?.name ?? ''} ${t.title} ${t.category} ${t.reportedBy}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [typeItems, statusFilter, search, getStudentById]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Toolbar */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex rounded-md bg-light-surface p-1 border border-light-outline-variant overflow-x-auto">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-sm text-label-sm whitespace-nowrap transition-colors ${
                  statusFilter === tab
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab}
                {tab === 'Menunggu' && pendingCount > 0 ? ` (${pendingCount})` : ''}
              </button>
            ))}
          </div>

          <div className="relative min-w-[200px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari siswa atau catatan..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-9 pr-3 py-1.5 text-body-sm focus:outline-none focus:border-light-primary"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenNew(type)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Catat {type === 'reward' ? 'Reward' : 'Pelanggaran'}
        </button>
      </section>

      {/* Transactions Table */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Tanggal</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Siswa / Santri</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Rincian</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Poin</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Status</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-md py-10 text-center text-body-sm text-light-on-surface-variant">
                    Tidak ada transaksi pada filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((trx) => {
                  const stu = getStudentById(trx.studentId);
                  return (
                    <tr key={trx.id} className="hover:bg-light-surface/50">
                      <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant whitespace-nowrap tabular-nums">
                        {formatDateID(trx.date)}
                      </td>
                      <td className="px-gutter-md py-3">
                        <button
                          type="button"
                          onClick={() => stu && onSelectStudent(stu.id)}
                          className="font-medium text-body-md text-light-on-surface hover:text-light-primary text-left"
                        >
                          {stu?.name ?? 'Siswa'}
                        </button>
                        <p className="text-body-sm text-light-on-surface-variant">
                          {stu?.className} · Pelapor: {trx.reportedBy}
                        </p>
                      </td>
                      <td className="px-gutter-md py-3 max-w-md">
                        <p className="text-body-md text-light-on-surface font-medium">{trx.title}</p>
                        <p className="text-body-sm text-light-on-surface-variant">{trx.notes}</p>
                        {trx.evidenceNote && (
                          <p className="text-body-sm text-light-secondary mt-0.5">
                            Bukti: {trx.evidenceNote}
                          </p>
                        )}
                      </td>
                      <td className="px-gutter-md py-3 text-right">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm tabular-nums ${
                            type === 'reward'
                              ? 'bg-light-success-container text-light-on-success-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {type === 'reward' ? '+' : '-'}
                          {trx.points}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm ${
                            trx.status === 'Disetujui'
                              ? 'bg-light-success-container text-light-on-success-container'
                              : trx.status === 'Menunggu'
                                ? 'bg-light-warning-container text-light-on-warning-container'
                                : 'bg-light-surface-variant text-light-on-surface-variant'
                          }`}
                        >
                          {trx.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3 text-right whitespace-nowrap">
                        {trx.status === 'Menunggu' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => verifyTransaction(trx.id, 'Disetujui')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-light-success text-light-on-success text-label-sm hover:opacity-90"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Setujui
                            </button>
                            <button
                              type="button"
                              onClick={() => verifyTransaction(trx.id, 'Ditolak')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-light-outline-variant text-light-on-surface-variant text-label-sm hover:bg-light-error-container hover:text-light-error"
                            >
                              <X className="w-3.5 h-3.5" />
                              Tolak
                            </button>
                          </div>
                        ) : (
                          <span className="text-body-sm text-light-on-surface-variant">
                            {trx.verifiedBy ?? '—'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
