import { useMemo, useState } from 'react';
import { ArrowUpDown, Search } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import { CLASS_OPTIONS, SHORT_DORM_LABEL } from '../../data/seedData';
import { formatSignedPoints } from '../../utils/format';

interface AccumulationViewProps {
  onSelectStudent: (studentId: string) => void;
}

export function AccumulationView({ onSelectStudent }: AccumulationViewProps) {
  const { studentBalances } = useSimrap();
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('Semua Kelas');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');

  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    return studentBalances
      .filter((b) => {
        if (classFilter !== 'Semua Kelas' && b.student.className !== classFilter) return false;
        if (q && !`${b.student.name} ${b.student.nis}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => (sortDir === 'desc' ? b.netBalance - a.netBalance : a.netBalance - b.netBalance));
  }, [studentBalances, search, classFilter, sortDir]);

  const totalRewardAll = sorted.reduce((acc, b) => acc + b.rewardPoints, 0);
  const totalPunishAll = sorted.reduce((acc, b) => acc + b.punishmentPoints, 0);
  const netAverage = sorted.length > 0 ? Math.round((totalRewardAll - totalPunishAll) / sorted.length) : 0;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
        <div className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg">
          <p className="text-label-md text-light-on-surface-variant">Total Poin Reward (Sampel Aktif)</p>
          <p className="font-display text-headline-lg text-light-success tabular-nums mt-1">
            +{totalRewardAll}
          </p>
        </div>
        <div className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg">
          <p className="text-label-md text-light-on-surface-variant">Total Poin Pelanggaran</p>
          <p className="font-display text-headline-lg text-light-error tabular-nums mt-1">
            -{totalPunishAll}
          </p>
        </div>
        <div className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg">
          <p className="text-label-md text-light-on-surface-variant">Rata-rata Saldo Poin</p>
          <p className="font-display text-headline-lg text-light-primary tabular-nums mt-1">
            {formatSignedPoints(netAverage)}
          </p>
        </div>
      </section>

      {/* Toolbar */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau NIS..."
              className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-9 pr-3 py-1.5 text-body-sm focus:outline-none focus:border-light-primary"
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
        </div>
        <button
          type="button"
          onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface"
        >
          <ArrowUpDown className="w-4 h-4" />
          Urutkan Saldo: {sortDir === 'desc' ? 'Tertinggi' : 'Terendah'}
        </button>
      </section>

      {/* Table */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">#</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Nama Siswa</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Kelas / Kamar</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Reward</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Punishment</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">Saldo Akhir</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Klasifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {sorted.map((b, idx) => (
                <tr
                  key={b.student.id}
                  onClick={() => onSelectStudent(b.student.id)}
                  className="hover:bg-light-surface/60 cursor-pointer"
                >
                  <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="px-gutter-md py-3 font-medium text-body-md text-light-on-surface">
                    {b.student.name}
                  </td>
                  <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant whitespace-nowrap">
                    {b.student.className} · {SHORT_DORM_LABEL(b.student.dormName)}
                  </td>
                  <td className="px-gutter-md py-3 text-right text-body-sm text-light-success tabular-nums">
                    +{b.rewardPoints}
                  </td>
                  <td className="px-gutter-md py-3 text-right text-body-sm text-light-error tabular-nums">
                    -{b.punishmentPoints}
                  </td>
                  <td className="px-gutter-md py-3 text-right font-semibold text-body-md tabular-nums">
                    <span className={b.netBalance >= 0 ? 'text-light-primary' : 'text-light-error'}>
                      {formatSignedPoints(b.netBalance)}
                    </span>
                  </td>
                  <td className="px-gutter-md py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm ${
                        b.statusLabel === 'Teladan' || b.statusLabel === 'Baik'
                          ? 'bg-light-success-container text-light-on-success-container'
                          : b.statusLabel === 'Perlu Perhatian'
                            ? 'bg-light-warning-container text-light-on-warning-container'
                            : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {b.statusLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
