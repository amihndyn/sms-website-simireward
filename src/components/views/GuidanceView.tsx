import React, { useState } from 'react';
import { Calendar, HeartHandshake, Lock, MessageSquarePlus, Plus } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import type { GuidanceLevel, GuidanceStatus } from '../../types/simrap';
import { formatDateID, formatSignedPoints } from '../../utils/format';
import { Modal } from '../ui/Modal';

export function GuidanceView() {
  const {
    state,
    getStudentById,
    getStudentBalance,
    addGuidanceCase,
    updateGuidanceStatus,
    addGuidanceNote,
  } = useSimrap();

  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [noteModalCaseId, setNoteModalCaseId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [noteConfidential, setNoteConfidential] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'Semua' | GuidanceStatus>('Semua');

  const [form, setForm] = useState({
    studentId: state.students[3]?.id || state.students[0]?.id || '',
    level: 'Perlu Perhatian' as GuidanceLevel,
    assignedTo: 'Usth. Siti Rahmawati, S.Psi',
    scheduledDate: '2026-12-27',
    reason: '',
  });

  const visibleCases = state.guidanceCases.filter(
    (c) => statusFilter === 'Semua' || c.status === statusFilter,
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.reason.trim()) return;
    addGuidanceCase(form);
    setNewCaseOpen(false);
    setForm((f) => ({ ...f, reason: '' }));
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteModalCaseId || !noteText.trim()) return;
    addGuidanceNote(noteModalCaseId, noteText.trim(), noteConfidential);
    setNoteText('');
    setNoteModalCaseId(null);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Privacy Banner */}
      <div className="bg-light-surface-cream text-light-on-surface-cream rounded-lg border border-muted-gold/30 p-gutter-md flex items-start gap-gutter-sm">
        <HeartHandshake className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" />
        <p className="text-body-sm">
          Pembinaan bersifat dialogis, solutif, dan rahasia. Catatan konseling bertanda gembok hanya dapat
          diakses oleh wali kelas terkait, musyrif asrama, tim BK, dan pimpinan lembaga.
        </p>
      </div>

      {/* Toolbar */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="inline-flex rounded-md bg-light-surface p-1 border border-light-outline-variant">
          {(['Semua', 'Baru', 'Berjalan', 'Selesai'] as const).map((tab) => (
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
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setNewCaseOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Jadwalkan Pembinaan
        </button>
      </section>

      {/* Case Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
        {visibleCases.length === 0 ? (
          <div className="lg:col-span-2 bg-light-surface-card rounded-lg border border-light-outline-variant p-10 text-center text-body-sm text-light-on-surface-variant">
            Belum ada agenda pembinaan pada status ini.
          </div>
        ) : (
          visibleCases.map((gc) => {
            const stu = getStudentById(gc.studentId);
            const bal = getStudentBalance(gc.studentId);
            return (
              <article
                key={gc.id}
                className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface">{stu?.name ?? 'Siswa'}</h3>
                    <p className="text-body-sm text-light-on-surface-variant">
                      {stu?.className} · {stu?.dormName} · Saldo:{' '}
                      <strong className="tabular-nums text-light-error">
                        {formatSignedPoints(bal?.netBalance ?? 0)}
                      </strong>
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm shrink-0 ${
                      gc.level === 'Pembinaan BK' || gc.level === 'Evaluasi Pimpinan'
                        ? 'bg-light-error-container text-light-on-error-container'
                        : 'bg-light-warning-container text-light-on-warning-container'
                    }`}
                  >
                    {gc.level}
                  </span>
                </div>

                <p className="text-body-sm text-light-on-surface">{gc.reason}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-body-sm text-light-on-surface-variant pt-2 border-t border-light-outline-variant">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {formatDateID(gc.scheduledDate)} · {gc.assignedTo}
                  </span>
                  <select
                    aria-label="Status Pembinaan"
                    value={gc.status}
                    onChange={(e) => updateGuidanceStatus(gc.id, e.target.value as GuidanceStatus)}
                    className="rounded-md border border-light-outline-variant bg-light-surface-card py-1 pl-2 pr-7 text-label-sm focus:outline-none focus:border-light-primary"
                  >
                    <option value="Baru">Baru</option>
                    <option value="Berjalan">Berjalan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>

                {/* Notes */}
                <div className="flex flex-col gap-2">
                  {gc.notes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-md bg-light-surface border border-light-outline-variant p-3 text-body-sm"
                    >
                      <div className="flex items-center justify-between gap-2 text-light-on-surface-variant mb-1">
                        <span className="font-medium text-light-on-surface flex items-center gap-1">
                          {n.confidential && <Lock className="w-3.5 h-3.5 text-light-secondary" />}
                          {n.author}
                        </span>
                        <span className="text-[11px]">{n.date}</span>
                      </div>
                      <p className="text-light-on-surface">{n.summary}</p>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setNoteModalCaseId(gc.id)}
                    className="self-start inline-flex items-center gap-1.5 text-label-sm text-light-primary hover:underline pt-1"
                  >
                    <MessageSquarePlus className="w-4 h-4" />
                    Tambah catatan konseling
                  </button>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* New Guidance Modal */}
      <Modal open={newCaseOpen} onClose={() => setNewCaseOpen(false)} title="Jadwalkan Pembinaan Baru">
        <form onSubmit={handleCreate} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Siswa / Santri</span>
            <select
              value={form.studentId}
              onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            >
              {state.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.className})
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Level Pembinaan</span>
              <select
                value={form.level}
                onChange={(e) => setForm((f) => ({ ...f, level: e.target.value as GuidanceLevel }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
              >
                <option value="Perlu Perhatian">Perlu Perhatian</option>
                <option value="Pembinaan BK">Pembinaan BK</option>
                <option value="Evaluasi Pimpinan">Evaluasi Pimpinan</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Tanggal Sesi</span>
              <input
                type="date"
                required
                value={form.scheduledDate}
                onChange={(e) => setForm((f) => ({ ...f, scheduledDate: e.target.value }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Pendamping</span>
            <input
              required
              value={form.assignedTo}
              onChange={(e) => setForm((f) => ({ ...f, assignedTo: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Fokus Pendampingan</span>
            <textarea
              rows={3}
              required
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            />
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setNewCaseOpen(false)}
              className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md"
            >
              Simpan Jadwal
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Note Modal */}
      <Modal
        open={Boolean(noteModalCaseId)}
        onClose={() => setNoteModalCaseId(null)}
        title="Tambah Catatan Konseling"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleAddNote} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Ringkasan Dialog &amp; Tindak Lanjut</span>
            <textarea
              rows={4}
              required
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Catat kesepakatan bersama siswa dan dukungan yang dibutuhkan..."
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-body-sm">
            <input
              type="checkbox"
              checked={noteConfidential}
              onChange={(e) => setNoteConfidential(e.target.checked)}
              className="w-4 h-4 accent-light-primary"
            />
            Tandai sebagai catatan rahasia petugas BK
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setNoteModalCaseId(null)}
              className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md"
            >
              Simpan Catatan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
