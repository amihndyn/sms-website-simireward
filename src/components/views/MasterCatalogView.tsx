import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import type { CatalogItem, PunishmentCategory, RewardCategory, SeverityLevel } from '../../types/simrap';
import { Modal } from '../ui/Modal';

const REWARD_CATEGORIES: RewardCategory[] = [
  'Ibadah Berjamaah',
  'Tahfidz & Target Hafalan',
  'Kedisiplinan & Tepat Waktu',
  'Akademik & Prestasi Lomba',
];

const PUNISHMENT_CATEGORIES: PunishmentCategory[] = [
  'Ringan — Keterlambatan',
  'Ringan — Kerapian & Atribut',
  'Sedang — Tugas Piket & Kegiatan',
  'Berat — Evaluasi Pimpinan',
];

export function MasterCatalogView({ type }: { type: 'reward' | 'punishment' }) {
  const { state, addCatalogItem, updateCatalogItem, deleteCatalogItem } = useSimrap();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Semua Kategori');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CatalogItem | null>(null);

  const categories = type === 'reward' ? REWARD_CATEGORIES : PUNISHMENT_CATEGORIES;
  const levelOptions: SeverityLevel[] =
    type === 'reward' ? ['Ringan', 'Utama', 'Istimewa'] : ['Ringan', 'Sedang', 'Berat'];

  const [form, setForm] = useState<{
    code: string;
    title: string;
    category: RewardCategory | PunishmentCategory;
    points: number;
    level: SeverityLevel;
    description: string;
    active: boolean;
  }>({
    code: '',
    title: '',
    category: categories[0],
    points: type === 'reward' ? 15 : 5,
    level: levelOptions[0],
    description: '',
    active: true,
  });

  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.catalog.filter((c) => {
      if (c.type !== type) return false;
      if (categoryFilter !== 'Semua Kategori' && c.category !== categoryFilter) return false;
      if (q && !`${c.code} ${c.title} ${c.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.catalog, type, search, categoryFilter]);

  const openAdd = () => {
    setEditing(null);
    const prefix = type === 'reward' ? 'RWD' : 'PUN';
    const nextNum = String(items.length + 1).padStart(2, '0');
    setForm({
      code: `${prefix}-${nextNum}`,
      title: '',
      category: categories[0],
      points: type === 'reward' ? 15 : 5,
      level: levelOptions[0],
      description: '',
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (item: CatalogItem) => {
    setEditing(item);
    setForm({
      code: item.code,
      title: item.title,
      category: item.category,
      points: item.points,
      level: item.level,
      description: item.description,
      active: item.active,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    if (editing) {
      updateCatalogItem(editing.id, form);
    } else {
      addCatalogItem({ ...form, type });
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
              placeholder={`Cari kode atau nama ${type === 'reward' ? 'reward' : 'pelanggaran'}...`}
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-9 pr-3 py-1.5 text-body-sm focus:outline-none focus:border-light-primary"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-card py-1.5 pl-3 pr-8 text-body-sm focus:outline-none focus:border-light-primary"
          >
            <option value="Semua Kategori">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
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
          Tambah {type === 'reward' ? 'Master Reward' : 'Master Punishment'}
        </button>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
        {items.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3 bg-light-surface-card rounded-lg border border-light-outline-variant p-10 text-center text-body-sm text-light-on-surface-variant">
            Tidak ada item katalog yang cocok.
          </div>
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-body-sm text-light-on-surface-variant tabular-nums">
                    {item.code} · {item.level}
                  </span>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm tabular-nums shrink-0 ${
                      type === 'reward'
                        ? 'bg-light-success-container text-light-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {type === 'reward' ? '+' : '-'}
                    {item.points} poin
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">{item.title}</h3>
                <p className="text-body-sm text-light-secondary">{item.category}</p>
                <p className="text-body-sm text-light-on-surface-variant">{item.description}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => updateCatalogItem(item.id, { active: !item.active })}
                  className="text-label-sm text-light-on-surface-variant hover:text-light-primary"
                >
                  Status: {item.active ? 'Aktif' : 'Nonaktif'}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-primary-container hover:text-light-primary"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCatalogItem(item.id)}
                    aria-label={`Hapus ${item.title}`}
                    className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `Edit ${type === 'reward' ? 'Master Reward' : 'Master Punishment'}`
            : `Tambah ${type === 'reward' ? 'Master Reward' : 'Master Punishment'}`
        }
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Kode</span>
              <input
                required
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Bobot Poin</span>
              <input
                type="number"
                min={1}
                max={100}
                required
                value={form.points}
                onChange={(e) => setForm((f) => ({ ...f, points: Number(e.target.value) || 1 }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md tabular-nums focus:outline-none focus:border-light-primary"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Nama Item</span>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Kategori</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category: e.target.value as RewardCategory | PunishmentCategory,
                  }))
                }
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-light-on-surface">Tingkat</span>
              <select
                value={form.level}
                onChange={(e) => setForm((f) => ({ ...f, level: e.target.value as SeverityLevel }))}
                className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
              >
                {levelOptions.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-label-md text-light-on-surface">Deskripsi / Kriteria</span>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary"
            />
          </label>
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
              Simpan Item
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
