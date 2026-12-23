import React, { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import { CLASS_OPTIONS, DORM_OPTIONS, SHORT_DORM_LABEL } from '../../data/seedData';
import type { Student } from '../../types/simrap';
import { formatSignedPoints } from '../../utils/format';
import { Modal } from '../ui/Modal';

interface StudentsViewProps {
  onSelectStudent: (studentId: string) => void;
}

export function StudentsView({ onSelectStudent }: StudentsViewProps) {
  const { studentBalances, addStudent, updateStudent, deleteStudent } = useSimrap();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('Semua Kelas');
  const [dormFilter, setDormFilter] = useState('Semua Kamar');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);

  const [form, setForm] = useState({
    nis: '',
    name: '',
    className: 'X IPA 1',
    dormName: 'Asrama Al-Farabi',
    guardianName: '',
    guardianPhone: '',
    gender: 'L' as 'L' | 'P',
    status: 'Aktif' as Student['status'],
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return studentBalances.filter((b) => {
      if (classFilter !== 'Semua Kelas' && b.student.className !== classFilter) return false;
      if (dormFilter !== 'Semua Kamar' && b.student.dormName !== dormFilter) return false;
      if (q && !`${b.student.name} ${b.student.nis} ${b.student.guardianName}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [studentBalances, search, classFilter, dormFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({
      nis: `2026${String(Math.floor(1000 + Math.random() * 8999))}`,
      name: '',
      className: 'X IPA 1',
      dormName: 'Asrama Al-Farabi',
      guardianName: '',
      guardianPhone: '',
      gender: 'L',
      status: 'Aktif',
    });
    setModalOpen(true);
  };

  const openEdit = (stu: Student) => {
    setEditing(stu);
    setForm({
      nis: stu.nis,
      name: stu.name,
      className: stu.className,
      dormName: stu.dormName,
      guardianName: stu.guardianName,
      guardianPhone: stu.guardianPhone,
      gender: stu.gender,
      status: stu.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      updateStudent(editing.id, form);
    } else {
      addStudent(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Toolbar */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, NIS, atau wali..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-9 pr-3 py-1.5 text-body-sm focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
          </div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-card py-1.5 pl-3 pr-8 text-body-sm focus:outline-none focus:border-light-primary"
          >
            {CLASS_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={dormFilter}
            onChange={(e) => setDormFilter(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-card py-1.5 pl-3 pr-8 text-body-sm focus:outline-none focus:border-light-primary"
          >
            {DORM_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Siswa/Santri
        </button>
      </section>

      {/* Table */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between">
          <p className="font-title text-title-md text-light-on-surface">
            Direktori Siswa / Santri ({filtered.length})
          </p>
          <p className="text-body-sm text-light-on-surface-variant">
            Klik ikon mata untuk melihat riwayat poin lengkap
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">NIS</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Nama Siswa</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Kelas / Kamar</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Orang Tua / Wali</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Saldo</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-gutter-md py-10 text-center text-body-sm text-light-on-surface-variant">
                    Tidak ada data siswa yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.student.id} className="hover:bg-light-surface/50">
                    <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant tabular-nums">
                      {b.student.nis}
                    </td>
                    <td className="px-gutter-md py-3">
                      <button
                        type="button"
                        onClick={() => onSelectStudent(b.student.id)}
                        className="font-medium text-body-md text-light-on-surface hover:text-light-primary text-left"
                      >
                        {b.student.name}
                      </button>
                      <p className="text-body-sm text-light-on-surface-variant">
                        {b.student.gender === 'L' ? 'Putra' : 'Putri'} · {b.student.status}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant whitespace-nowrap">
                      {b.student.className} · {SHORT_DORM_LABEL(b.student.dormName)}
                    </td>
                    <td className="px-gutter-md py-3">
                      <p className="text-body-sm text-light-on-surface">{b.student.guardianName}</p>
                      <p className="text-body-sm text-light-on-surface-variant tabular-nums">
                        {b.student.guardianPhone}
                      </p>
                    </td>
                    <td className="px-gutter-md py-3 text-right">
                      <span
                        className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full text-label-sm tabular-nums ${
                          b.netBalance >= 0
                            ? 'bg-light-success-container text-light-on-success-container'
                            : b.netBalance <= -25
                              ? 'bg-light-error-container text-light-on-error-container'
                              : 'bg-light-warning-container text-light-on-warning-container'
                        }`}
                      >
                        {formatSignedPoints(b.netBalance)}
                      </span>
                    </td>
                    <td className="px-gutter-md py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectStudent(b.student.id)}
                          aria-label={`Lihat ${b.student.name}`}
                          className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-primary-container hover:text-light-primary"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(b.student)}
                          aria-label={`Edit ${b.student.name}`}
                          className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-primary-container hover:text-light-primary"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteStudent(b.student.id)}
                          aria-label={`Hapus ${b.student.name}`}
                          className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Perbarui Data Siswa/Santri' : 'Tambah Siswa/Santri Baru'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">NIS</span>
              <input
                required
                value={form.nis}
                onChange={(e) => setForm((f) => ({ ...f, nis: e.target.value }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Jenis Kelamin</span>
              <select
                value={form.gender}
                onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value as 'L' | 'P' }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              >
                <option value="L">Laki-laki (Putra)</option>
                <option value="P">Perempuan (Putri)</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Nama Lengkap</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Nama sesuai dokumen resmi"
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Kelas</span>
              <select
                value={form.className}
                onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              >
                {CLASS_OPTIONS.slice(1).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Kamar Asrama</span>
              <select
                value={form.dormName}
                onChange={(e) => setForm((f) => ({ ...f, dormName: e.target.value }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              >
                {DORM_OPTIONS.slice(1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Nama Orang Tua / Wali</span>
              <input
                required
                value={form.guardianName}
                onChange={(e) => setForm((f) => ({ ...f, guardianName: e.target.value }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">No. Telepon Wali</span>
              <input
                required
                value={form.guardianPhone}
                onChange={(e) => setForm((f) => ({ ...f, guardianPhone: e.target.value }))}
                placeholder="08xx-xxxx-xxxx"
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md hover:bg-light-surface"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90"
            >
              {editing ? 'Simpan Perubahan' : 'Simpan Data'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
