import { useState } from 'react';
import { Check, MessageSquareText, X } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import type { ClarificationStatus } from '../../types/simrap';
import { Modal } from '../ui/Modal';

export function ClarificationsView() {
  const { state, getStudentById, resolveClarification } = useSimrap();
  const [filter, setFilter] = useState<'Semua' | ClarificationStatus>('Semua');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [decision, setDecision] = useState<'Diterima' | 'Ditolak'>('Diterima');
  const [responseText, setResponseText] = useState('');

  const items = state.clarifications.filter((c) => filter === 'Semua' || c.status === filter);
  const activeReq = state.clarifications.find((c) => c.id === activeId);

  const openResolve = (id: string, targetDecision: 'Diterima' | 'Ditolak') => {
    setActiveId(id);
    setDecision(targetDecision);
    setResponseText(
      targetDecision === 'Diterima'
        ? 'Setelah verifikasi saksi dan petugas piket, klarifikasi diterima dan poin pelanggaran dibatalkan.'
        : 'Berdasarkan hasil konfirmasi petugas terkait, catatan pelanggaran dinyatakan sesuai fakta lapangan.',
    );
  };

  const handleConfirm = () => {
    if (!activeId || !responseText.trim()) return;
    resolveClarification(activeId, decision, responseText.trim());
    setActiveId(null);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="bg-light-surface-cream text-light-on-surface-cream rounded-lg border border-muted-gold/30 p-gutter-md flex items-start gap-gutter-sm">
        <MessageSquareText className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" />
        <p className="text-body-sm">
          Setiap siswa atau wali memiliki hak klarifikasi atas catatan pelanggaran. Jika klarifikasi diterima,
          poin terkait dibatalkan otomatis dan tercatat dalam Audit Log.
        </p>
      </div>

      <div className="inline-flex self-start rounded-md bg-light-surface-card p-1 border border-light-outline-variant">
        {(['Semua', 'Menunggu', 'Diterima', 'Ditolak'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-sm text-label-sm whitespace-nowrap transition-colors ${
              filter === tab
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <section className="flex flex-col gap-gutter-md">
        {items.length === 0 ? (
          <div className="bg-light-surface-card rounded-lg border border-light-outline-variant p-10 text-center text-body-sm text-light-on-surface-variant">
            Tidak ada pengajuan klarifikasi pada kategori ini.
          </div>
        ) : (
          items.map((req) => {
            const stu = getStudentById(req.studentId);
            const trx = state.transactions.find((t) => t.id === req.transactionId);
            return (
              <article
                key={req.id}
                className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {stu?.name ?? 'Siswa'} — {req.reason}
                    </h3>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Diajukan oleh {req.submittedBy} · {req.submittedAt}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm ${
                      req.status === 'Menunggu'
                        ? 'bg-light-warning-container text-light-on-warning-container'
                        : req.status === 'Diterima'
                          ? 'bg-light-success-container text-light-on-success-container'
                          : 'bg-light-surface-variant text-light-on-surface-variant'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                {trx && (
                  <div className="rounded-md bg-light-surface border border-light-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-3">
                    <span className="text-body-sm text-light-on-surface">
                      Transaksi terkait: <strong>{trx.title}</strong> ({trx.status})
                    </span>
                    <span className="text-label-sm text-light-error tabular-nums">-{trx.points} poin</span>
                  </div>
                )}

                <p className="text-body-md text-light-on-surface">{req.statement}</p>

                {req.response && (
                  <div className="rounded-md bg-light-primary-container/50 border border-light-primary/15 px-gutter-md py-gutter-sm text-body-sm">
                    <p className="font-medium text-light-primary">
                      Tanggapan ({req.resolvedBy} · {req.resolvedAt}):
                    </p>
                    <p className="text-light-on-surface mt-0.5">{req.response}</p>
                  </div>
                )}

                {req.status === 'Menunggu' && (
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => openResolve(req.id, 'Ditolak')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-error-container hover:text-light-error"
                    >
                      <X className="w-4 h-4" />
                      Tolak Klarifikasi
                    </button>
                    <button
                      type="button"
                      onClick={() => openResolve(req.id, 'Diterima')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-success text-light-on-success text-label-md hover:opacity-90"
                    >
                      <Check className="w-4 h-4" />
                      Terima &amp; Batalkan Poin
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>

      <Modal
        open={Boolean(activeReq)}
        onClose={() => setActiveId(null)}
        title={decision === 'Diterima' ? 'Terima Klarifikasi' : 'Tolak Klarifikasi'}
        subtitle="Tanggapan tertulis akan ditampilkan kepada pengaju."
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Tanggapan Resmi</span>
            <textarea
              rows={4}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className={`px-4 py-2 rounded-md text-label-md ${
                decision === 'Diterima'
                  ? 'bg-light-success text-light-on-success'
                  : 'bg-light-error text-light-on-error'
              }`}
            >
              Konfirmasi Keputusan
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
