import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import { Modal } from '../ui/Modal';

export function SettingsView() {
  const { state, updateSettings, resetDemoData } = useSimrap();
  const [form, setForm] = useState(state.settings);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setForm(state.settings);
  }, [state.settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <form
        onSubmit={handleSave}
        className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-lg"
      >
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-primary border-b border-light-outline-variant pb-2">
            Profil Lembaga &amp; Periode Aktif
          </h2>
          <label className="flex flex-col gap-1">
            <span className="text-label-md">Nama Lembaga / Sekolah / Pesantren</span>
            <input
              required
              value={form.institutionName}
              onChange={(e) => setForm((f) => ({ ...f, institutionName: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Tahun Pelajaran</span>
              <select
                value={form.academicYear}
                onChange={(e) => setForm((f) => ({ ...f, academicYear: e.target.value }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
              >
                <option value="TP 2026/2027">TP 2026/2027</option>
                <option value="TP 2025/2026">TP 2025/2026</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Semester Aktif</span>
              <select
                value={form.semester}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    semester: e.target.value as 'Semester Ganjil' | 'Semester Genap',
                  }))
                }
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md"
              >
                <option value="Semester Ganjil">Semester Ganjil</option>
                <option value="Semester Genap">Semester Genap</option>
              </select>
            </label>
          </div>
        </section>

        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-primary border-b border-light-outline-variant pb-2">
            Ambang Poin Pembinaan &amp; Apresiasi
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Ambang Siswa Teladan (≥)</span>
              <input
                type="number"
                value={form.thresholdExemplar}
                onChange={(e) => setForm((f) => ({ ...f, thresholdExemplar: Number(e.target.value) }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Ambang Perlu Perhatian (≤)</span>
              <input
                type="number"
                value={form.thresholdAttention}
                onChange={(e) => setForm((f) => ({ ...f, thresholdAttention: Number(e.target.value) }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Ambang Pembinaan BK (≤)</span>
              <input
                type="number"
                value={form.thresholdBK}
                onChange={(e) => setForm((f) => ({ ...f, thresholdBK: Number(e.target.value) }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md tabular-nums"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md">Ambang Evaluasi Pimpinan (≤)</span>
              <input
                type="number"
                value={form.thresholdLeadership}
                onChange={(e) => setForm((f) => ({ ...f, thresholdLeadership: Number(e.target.value) }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md tabular-nums"
              />
            </label>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-lg text-light-primary border-b border-light-outline-variant pb-2">
            Alur Verifikasi &amp; Akses
          </h2>
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <p className="text-body-md text-light-on-surface font-medium">Wajib Verifikasi Reward</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Pengajuan reward baru masuk antrean persetujuan sebelum menambah poin siswa.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.requireVerificationReward}
              onChange={(e) => setForm((f) => ({ ...f, requireVerificationReward: e.target.checked }))}
              className="w-5 h-5 accent-light-primary shrink-0"
            />
          </label>
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <p className="text-body-md text-light-on-surface font-medium">Wajib Verifikasi Pelanggaran</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Laporan pelanggaran diverifikasi berjenjang agar tetap objektif.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.requireVerificationPunishment}
              onChange={(e) =>
                setForm((f) => ({ ...f, requireVerificationPunishment: e.target.checked }))
              }
              className="w-5 h-5 accent-light-primary shrink-0"
            />
          </label>
          <label className="flex items-center justify-between gap-4 py-1 cursor-pointer">
            <div>
              <p className="text-body-md text-light-on-surface font-medium">Portal Orang Tua / Wali</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Izinkan wali memantau saldo poin dan mengirimkan klarifikasi.
              </p>
            </div>
            <input
              type="checkbox"
              checked={form.enableGuardianPortal}
              onChange={(e) => setForm((f) => ({ ...f, enableGuardianPortal: e.target.checked }))}
              className="w-5 h-5 accent-light-primary shrink-0"
            />
          </label>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-light-outline-variant text-label-md text-light-error hover:bg-light-error-container"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Data Simulasi
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90"
          >
            <Save className="w-4 h-4" />
            Simpan Pengaturan
          </button>
        </div>
      </form>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset Data Simulasi?"
        subtitle="Seluruh perubahan lokal akan dikembalikan ke data awal SIMRAP."
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setConfirmReset(false)}
            className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setConfirmReset(false);
            }}
            className="px-4 py-2 rounded-md bg-light-error text-light-on-error text-label-md"
          >
            Ya, Reset Data
          </button>
        </div>
      </Modal>
    </div>
  );
}
