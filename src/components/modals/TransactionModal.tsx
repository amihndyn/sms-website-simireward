import React, { useEffect, useState } from 'react';
import { useSimrap } from '../../context/SimrapContext';
import { Modal } from '../ui/Modal';

interface TransactionModalProps {
  open: boolean;
  type: 'reward' | 'punishment';
  defaultStudentId?: string;
  onClose: () => void;
}

export function TransactionModal({ open, type, defaultStudentId, onClose }: TransactionModalProps) {
  const { state, addTransaction } = useSimrap();
  const catalogOptions = state.catalog.filter((c) => c.type === type && c.active);

  const [studentId, setStudentId] = useState(defaultStudentId || state.students[0]?.id || '');
  const [catalogItemId, setCatalogItemId] = useState(catalogOptions[0]?.id || '');
  const [date, setDate] = useState('2026-12-22');
  const [notes, setNotes] = useState('');
  const [evidenceNote, setEvidenceNote] = useState('');

  useEffect(() => {
    if (open) {
      setStudentId(defaultStudentId || state.students[0]?.id || '');
      const firstItem = state.catalog.find((c) => c.type === type && c.active);
      setCatalogItemId(firstItem?.id || '');
      setDate('2026-12-22');
      setNotes('');
      setEvidenceNote('');
    }
  }, [open, type, defaultStudentId, state.students, state.catalog]);

  const selectedItem = catalogOptions.find((c) => c.id === catalogItemId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !catalogItemId) return;
    addTransaction({
      type,
      studentId,
      catalogItemId,
      date,
      notes: notes.trim() || 'Dicatat melalui formulir cepat Dashboard.',
      evidenceNote: evidenceNote.trim() || undefined,
    });
    onClose();
  };

  const requiresApproval =
    type === 'reward'
      ? state.settings.requireVerificationReward
      : state.settings.requireVerificationPunishment;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={type === 'reward' ? 'Catat Reward Siswa/Santri' : 'Catat Laporan Pelanggaran'}
      subtitle={
        requiresApproval
          ? 'Catatan baru akan masuk ke Antrean Verifikasi sebelum poin diaktifkan.'
          : 'Catatan akan langsung disetujui dan memperbarui saldo poin siswa.'
      }
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
        <label className="flex flex-col gap-gutter-xs">
          <span className="text-label-md text-light-on-surface">Pilih Siswa / Santri</span>
          <select
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface-card px-3 py-2 text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {state.students.map((stu) => (
              <option key={stu.id} value={stu.id}>
                {stu.name} ({stu.className} · {stu.dormName})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="text-label-md text-light-on-surface">
            {type === 'reward' ? 'Jenis Reward' : 'Jenis Pelanggaran'}
          </span>
          <select
            required
            value={catalogItemId}
            onChange={(e) => setCatalogItemId(e.target.value)}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface-card px-3 py-2 text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {catalogOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.code} — {item.title} ({type === 'reward' ? '+' : '-'}
                {item.points} poin)
              </option>
            ))}
          </select>
        </label>

        {selectedItem && (
          <div className="rounded-md bg-light-surface-cream border border-muted-gold/30 px-gutter-md py-gutter-sm flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-label-md text-light-on-surface-cream truncate">{selectedItem.category}</p>
              <p className="text-body-sm text-light-on-surface-variant">{selectedItem.description}</p>
            </div>
            <span
              className={`shrink-0 font-headline text-title-md tabular-nums px-2.5 py-1 rounded-full ${
                type === 'reward'
                  ? 'bg-light-success-container text-light-on-success-container'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              {type === 'reward' ? '+' : '-'}
              {selectedItem.points}
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-light-on-surface">Tanggal Kejadian</span>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-card px-3 py-2 text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="text-label-md text-light-on-surface">Ref. Bukti (Opsional)</span>
            <input
              type="text"
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              placeholder="Contoh: Lembar mutabaah #12"
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-card px-3 py-2 text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </label>
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="text-label-md text-light-on-surface">Uraian / Catatan Objektif</span>
          <textarea
            rows={3}
            required
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              type === 'reward'
                ? 'Jelaskan konteks pencapaian atau perilaku positif...'
                : 'Tuliskan kronologi objektif tanpa bahasa menyudutkan...'
            }
            className="w-full rounded-md border border-light-outline-variant bg-light-surface-card px-3 py-2 text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          />
        </label>

        <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface"
          >
            Batal
          </button>
          <button
            type="submit"
            className={`px-4 py-2 rounded-md text-label-md transition-colors ${
              type === 'reward'
                ? 'bg-light-primary text-light-on-primary hover:bg-navy-blue/90'
                : 'bg-light-error text-light-on-error hover:bg-light-error/90'
            }`}
          >
            {type === 'reward' ? 'Simpan Catatan Reward' : 'Kirim Laporan Pelanggaran'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
