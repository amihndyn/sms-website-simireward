import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Power, Search } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import type { AppUser, UserRole } from '../../types/simrap';
import { Modal } from '../ui/Modal';

const ROLE_OPTIONS: UserRole[] = [
  'Super Admin',
  'Kepala Sekolah',
  'Tim BK',
  'Wali Kelas',
  'Musyrif',
  'Wali Santri',
];

export function UsersView() {
  const { state, addUser, updateUser, toggleUserActive } = useSimrap();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('Semua Peran');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'Wali Kelas' as UserRole,
    unit: '',
    active: true,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.users.filter((u) => {
      if (roleFilter !== 'Semua Peran' && u.role !== roleFilter) return false;
      if (q && !`${u.name} ${u.email} ${u.unit}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.users, search, roleFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', email: '', role: 'Wali Kelas', unit: '', active: true });
    setModalOpen(true);
  };

  const openEdit = (u: AppUser) => {
    setEditing(u);
    setForm({ name: u.name, email: u.email, role: u.role, unit: u.unit, active: u.active });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    if (editing) {
      updateUser(editing.id, form);
    } else {
      addUser(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, atau unit..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-9 pr-3 py-1.5 text-body-sm focus:outline-none focus:border-light-primary"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-card py-1.5 pl-3 pr-8 text-body-sm focus:outline-none focus:border-light-primary"
          >
            <option value="Semua Peran">Semua Peran</option>
            {ROLE_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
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
          Tambah Pengguna
        </button>
      </section>

      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Pengguna</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Peran</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Unit / Penugasan</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Login Terakhir</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Status</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-light-surface/50">
                  <td className="px-gutter-md py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-label-sm shrink-0">
                        {u.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-body-md font-medium text-light-on-surface">{u.name}</p>
                        <p className="text-body-sm text-light-on-surface-variant">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-gutter-md py-3 text-body-sm font-medium text-light-primary whitespace-nowrap">
                    {u.role}
                  </td>
                  <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant">{u.unit}</td>
                  <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                    {u.lastLogin}
                  </td>
                  <td className="px-gutter-md py-3">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm ${
                        u.active
                          ? 'bg-light-success-container text-light-on-success-container'
                          : 'bg-light-surface-variant text-light-on-surface-variant'
                      }`}
                    >
                      {u.active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </td>
                  <td className="px-gutter-md py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        aria-label={`Edit ${u.name}`}
                        className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-primary-container hover:text-light-primary"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u.id)}
                        aria-label={`Ubah status ${u.name}`}
                        className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-warning-container hover:text-light-warning"
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Perbarui Pengguna' : 'Tambah Pengguna Lembaga'}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Nama Lengkap</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Email Lembaga</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Peran Hak Akses</span>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as UserRole }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Unit / Penugasan</span>
              <input
                required
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}
                placeholder="Mis. Kelas XI IPA 1"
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
              Simpan Akun
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
