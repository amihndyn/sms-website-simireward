import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import { CLASS_OPTIONS } from '../../data/seedData';
import { formatNumberID, formatSignedPoints } from '../../utils/format';

export function ReportsView() {
  const {
    state,
    studentBalances,
    totalApprovedRewardCount,
    totalApprovedRewardPoints,
    totalApprovedPunishmentCount,
    totalApprovedPunishmentPoints,
    pushToast,
  } = useSimrap();
  const [classFilter, setClassFilter] = useState('Semua Kelas');

  const rows = useMemo(() => {
    return studentBalances
      .filter((b) => classFilter === 'Semua Kelas' || b.student.className === classFilter)
      .sort((a, b) => b.netBalance - a.netBalance);
  }, [studentBalances, classFilter]);

  const handleExportCSV = () => {
    const header = ['NIS', 'Nama', 'Kelas', 'Asrama', 'Reward', 'Punishment', 'Saldo', 'Klasifikasi'];
    const csvRows = [
      header.join(','),
      ...rows.map((r) =>
        [
          r.student.nis,
          `"${r.student.name}"`,
          `"${r.student.className}"`,
          `"${r.student.dormName}"`,
          r.rewardPoints,
          r.punishmentPoints,
          r.netBalance,
          `"${r.statusLabel}"`,
        ].join(','),
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-simrap-${classFilter.toLowerCase().replace(/\s+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    pushToast('Laporan CSV berhasil diunduh.');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Controls */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md no-print">
        <div className="flex flex-wrap items-center gap-gutter-sm">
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
          <span className="text-body-sm text-light-on-surface-variant">
            {state.settings.academicYear} · {state.settings.semester}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-light-outline-variant text-label-md text-light-primary hover:bg-light-primary-container"
          >
            <Printer className="w-4 h-4" />
            Cetak
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90"
          >
            <Download className="w-4 h-4" />
            Unduh CSV
          </button>
        </div>
      </section>

      {/* Printable Report Sheet */}
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
        <header className="border-b border-light-outline-variant pb-gutter-md">
          <h2 className="font-headline text-headline-md text-light-primary">
            Rekapitulasi Pembinaan Karakter &amp; Poin Kedisiplinan
          </h2>
          <p className="text-body-sm text-light-on-surface-variant mt-1">
            {state.settings.institutionName} · {state.settings.academicYear} ({state.settings.semester}) · Filter:{' '}
            {classFilter}
          </p>
        </header>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div className="rounded-md bg-light-surface p-gutter-md">
            <p className="text-body-sm text-light-on-surface-variant">Reward Disetujui</p>
            <p className="font-headline text-headline-md text-light-primary tabular-nums mt-0.5">
              {formatNumberID(totalApprovedRewardCount)}
            </p>
          </div>
          <div className="rounded-md bg-light-surface p-gutter-md">
            <p className="text-body-sm text-light-on-surface-variant">Total Poin Reward</p>
            <p className="font-headline text-headline-md text-light-success tabular-nums mt-0.5">
              +{formatNumberID(totalApprovedRewardPoints)}
            </p>
          </div>
          <div className="rounded-md bg-light-surface p-gutter-md">
            <p className="text-body-sm text-light-on-surface-variant">Pelanggaran Tercatat</p>
            <p className="font-headline text-headline-md text-light-primary tabular-nums mt-0.5">
              {formatNumberID(totalApprovedPunishmentCount)}
            </p>
          </div>
          <div className="rounded-md bg-light-surface p-gutter-md">
            <p className="text-body-sm text-light-on-surface-variant">Total Poin Pengurang</p>
            <p className="font-headline text-headline-md text-light-error tabular-nums mt-0.5">
              -{formatNumberID(totalApprovedPunishmentPoints)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-light-outline-variant">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm text-label-md text-light-on-surface-variant">NIS</th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-light-on-surface-variant">Nama Siswa</th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-light-on-surface-variant">Kelas</th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-light-on-surface-variant text-right">Reward</th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-light-on-surface-variant text-right">Punishment</th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-light-on-surface-variant text-right">Saldo</th>
                <th className="px-gutter-md py-gutter-sm text-label-md text-light-on-surface-variant">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {rows.map((r) => (
                <tr key={r.student.id}>
                  <td className="px-gutter-md py-2.5 text-body-sm tabular-nums text-light-on-surface-variant">
                    {r.student.nis}
                  </td>
                  <td className="px-gutter-md py-2.5 text-body-sm font-medium text-light-on-surface">
                    {r.student.name}
                  </td>
                  <td className="px-gutter-md py-2.5 text-body-sm text-light-on-surface-variant">
                    {r.student.className}
                  </td>
                  <td className="px-gutter-md py-2.5 text-body-sm text-right text-light-success tabular-nums">
                    +{r.rewardPoints}
                  </td>
                  <td className="px-gutter-md py-2.5 text-body-sm text-right text-light-error tabular-nums">
                    -{r.punishmentPoints}
                  </td>
                  <td className="px-gutter-md py-2.5 text-body-sm text-right font-semibold tabular-nums">
                    {formatSignedPoints(r.netBalance)}
                  </td>
                  <td className="px-gutter-md py-2.5 text-body-sm text-light-on-surface-variant">
                    {r.statusLabel}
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
