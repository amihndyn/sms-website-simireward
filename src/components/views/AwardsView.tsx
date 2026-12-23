import React, { useMemo, useState } from 'react';
import { Award, Plus, Printer, ShieldCheck } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import type { AwardRecord } from '../../types/simrap';
import { formatDateID, formatSignedPoints } from '../../utils/format';
import { Modal } from '../ui/Modal';

export function AwardsView() {
  const { state, studentBalances, getStudentById, issueAward } = useSimrap();
  const [issueOpen, setIssueOpen] = useState(false);
  const [previewAward, setPreviewAward] = useState<AwardRecord | null>(null);

  const eligibleStudents = useMemo(
    () =>
      [...studentBalances]
        .filter((b) => b.netBalance >= 50)
        .sort((a, b) => b.netBalance - a.netBalance),
    [studentBalances],
  );

  const [form, setForm] = useState({
    studentId: eligibleStudents[0]?.student.id || state.students[0]?.id || '',
    title: 'Santri Teladan Semester Ganjil',
    category: 'Akhlak & Kedisiplinan',
  });

  const handleIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.title.trim()) return;
    issueAward(form);
    setIssueOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-title text-title-md text-light-on-surface">
            Kandidat Teladan &amp; Arsip Sertifikat
          </h2>
          <p className="text-body-sm text-light-on-surface-variant">
            {eligibleStudents.length} siswa memenuhi ambang poin positif tinggi (≥ +50 poin)
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIssueOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Terbitkan Penghargaan
        </button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
        {state.awards.map((awd) => {
          const stu = getStudentById(awd.studentId);
          return (
            <article
              key={awd.id}
              className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <span className="w-10 h-10 rounded-lg bg-light-surface-cream border border-muted-gold/40 text-light-secondary flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-success-container text-light-on-success-container text-label-sm tabular-nums">
                    {formatSignedPoints(awd.pointsSnapshot)}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-primary mt-1">{awd.title}</h3>
                <p className="text-body-md font-medium text-light-on-surface">{stu?.name ?? 'Siswa'}</p>
                <p className="text-body-sm text-light-on-surface-variant">
                  {stu?.className} · {awd.category} · {awd.period}
                </p>
                <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                  No: {awd.certificateNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAward(awd)}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-light-outline-variant text-label-md text-light-primary hover:bg-light-primary-container transition-colors"
              >
                <Printer className="w-4 h-4" />
                Lihat &amp; Cetak Sertifikat
              </button>
            </article>
          );
        })}
      </section>

      {/* Issue Modal */}
      <Modal open={issueOpen} onClose={() => setIssueOpen(false)} title="Terbitkan Sertifikat Penghargaan">
        <form onSubmit={handleIssue} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Pilih Siswa / Santri</span>
            <select
              value={form.studentId}
              onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            >
              {studentBalances
                .slice()
                .sort((a, b) => b.netBalance - a.netBalance)
                .map((b) => (
                  <option key={b.student.id} value={b.student.id}>
                    {b.student.name} ({b.student.className} · {formatSignedPoints(b.netBalance)} poin)
                  </option>
                ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Judul Penghargaan</span>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Kategori Apresiasi</span>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
            >
              <option>Akhlak &amp; Kedisiplinan</option>
              <option>Ibadah Berjamaah</option>
              <option>Tahfidz &amp; Akademik</option>
              <option>Kepemimpinan Santri</option>
            </select>
          </label>
          <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setIssueOpen(false)}
              className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md"
            >
              Terbitkan
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Certificate Preview */}
      <Modal
        open={Boolean(previewAward)}
        onClose={() => setPreviewAward(null)}
        title="Pratinjau Sertifikat"
        maxWidthClass="max-w-2xl"
      >
        {previewAward && (
          <div className="flex flex-col gap-gutter-md">
            <div className="rounded-lg border-2 border-muted-gold bg-light-surface-cream p-8 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-light-primary text-muted-gold flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <p className="text-label-md text-light-secondary tracking-wide">
                {state.settings.institutionName}
              </p>
              <h3 className="font-display text-headline-lg text-light-primary">
                Piagam Penghargaan
              </h3>
              <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                Nomor: {previewAward.certificateNumber}
              </p>
              <p className="text-body-md text-light-on-surface mt-2">Diberikan dengan penuh apresiasi kepada:</p>
              <p className="font-headline text-display-lg-mobile text-light-primary">
                {getStudentById(previewAward.studentId)?.name ?? 'Siswa'}
              </p>
              <p className="text-body-md text-light-on-surface max-w-md">
                Atas capaian <strong>{previewAward.title}</strong> kategori{' '}
                <strong>{previewAward.category}</strong> pada {previewAward.period} dengan saldo poin{' '}
                <strong className="tabular-nums">{formatSignedPoints(previewAward.pointsSnapshot)}</strong>.
              </p>
              <div className="pt-6 text-body-sm text-light-on-surface-variant">
                <p>Ditetapkan tanggal {formatDateID(previewAward.issuedDate)}</p>
                <p className="font-medium text-light-on-surface mt-6">{previewAward.issuedBy}</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewAward(null)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md"
              >
                <Printer className="w-4 h-4" />
                Cetak Piagam
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
