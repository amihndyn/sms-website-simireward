import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Clock,
  HeartHandshake,
  Trophy,
  Users,
} from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import { CLASS_OPTIONS, DORM_OPTIONS, SHORT_DORM_LABEL } from '../../data/seedData';
import type { PunishmentCategory, RewardCategory } from '../../types/simrap';
import { formatNumberID, formatSignedPoints } from '../../utils/format';

interface DashboardViewProps {
  onSelectStudent: (studentId: string) => void;
}

export function DashboardView({ onSelectStudent }: DashboardViewProps) {
  const {
    state,
    setActiveRoute,
    pendingRewardCount,
    pendingPunishmentCount,
    totalApprovedRewardCount,
    totalApprovedRewardPoints,
    totalApprovedPunishmentCount,
    totalApprovedPunishmentPoints,
    monthlyTrends,
    rewardCategories,
    punishmentCategories,
    studentBalances,
  } = useSimrap();

  const [academicYear, setAcademicYear] = useState(state.settings.academicYear);
  const [semester, setSemester] = useState(state.settings.semester);
  const [selectedClass, setSelectedClass] = useState<string>('Semua Kelas');
  const [selectedDorm, setSelectedDorm] = useState<string>('Semua Kamar');
  const [categoryTab, setCategoryTab] = useState<'reward' | 'punishment'>('reward');
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);

  const isFiltered = selectedClass !== 'Semua Kelas' || selectedDorm !== 'Semua Kamar';
  const isHistoricalYear = academicYear !== state.settings.academicYear;

  const filteredBalances = useMemo(() => {
    return studentBalances.filter((b) => {
      if (selectedClass !== 'Semua Kelas' && b.student.className !== selectedClass) return false;
      if (selectedDorm !== 'Semua Kamar' && b.student.dormName !== selectedDorm) return false;
      return true;
    });
  }, [studentBalances, selectedClass, selectedDorm]);

  // Scale factor keeps unfiltered default exact to Stitch screenshot while responding to filters
  const scaleFactor = useMemo(() => {
    if (!isFiltered && !isHistoricalYear) return 1;
    let factor = 1;
    if (isFiltered) {
      factor = Math.max(0.08, filteredBalances.length / Math.max(1, state.students.length));
    }
    if (isHistoricalYear) {
      factor *= 0.88;
    }
    return factor;
  }, [isFiltered, isHistoricalYear, filteredBalances.length, state.students.length]);

  const kpiStudents = isFiltered
    ? filteredBalances.length
    : Math.round(state.settings.totalBaselineStudents * (isHistoricalYear ? 0.94 : 1));
  const kpiRewardCount = Math.round(totalApprovedRewardCount * scaleFactor);
  const kpiRewardPoints = Math.round(totalApprovedRewardPoints * scaleFactor);
  const kpiPunishCount = Math.round(totalApprovedPunishmentCount * scaleFactor);
  const kpiPunishPoints = Math.round(totalApprovedPunishmentPoints * scaleFactor);
  const totalPendingQueue = pendingRewardCount + pendingPunishmentCount;

  const scaledMonthly = useMemo(
    () =>
      monthlyTrends.map((m) => ({
        month: m.month,
        reward: Math.max(1, Math.round(m.reward * scaleFactor)),
        punishment: Math.max(0, Math.round(m.punishment * scaleFactor)),
      })),
    [monthlyTrends, scaleFactor],
  );

  const maxBarValue = useMemo(() => {
    const maxVal = Math.max(...scaledMonthly.map((m) => Math.max(m.reward, m.punishment)), 10);
    return Math.ceil(maxVal / 20) * 20;
  }, [scaledMonthly]);

  const rewardBarConfig: Array<{ key: RewardCategory; color: string }> = [
    { key: 'Ibadah Berjamaah', color: 'bg-light-primary' },
    { key: 'Tahfidz & Target Hafalan', color: 'bg-muted-gold' },
    { key: 'Kedisiplinan & Tepat Waktu', color: 'bg-light-success' },
    { key: 'Akademik & Prestasi Lomba', color: 'bg-light-secondary' },
  ];

  const punishmentBarConfig: Array<{ key: PunishmentCategory; color: string }> = [
    { key: 'Ringan — Keterlambatan', color: 'bg-light-warning' },
    { key: 'Ringan — Kerapian & Atribut', color: 'bg-muted-gold' },
    { key: 'Sedang — Tugas Piket & Kegiatan', color: 'bg-light-error' },
    { key: 'Berat — Evaluasi Pimpinan', color: 'bg-dark-charcoal' },
  ];

  const rewardTotalForBars = Object.values(rewardCategories).reduce((a, b) => a + b, 0) || 1;
  const punishmentTotalForBars = Object.values(punishmentCategories).reduce((a, b) => a + b, 0) || 1;

  const topStudents = useMemo(
    () => [...filteredBalances].sort((a, b) => b.netBalance - a.netBalance).slice(0, 3),
    [filteredBalances],
  );

  const guidanceStudents = useMemo(
    () =>
      [...filteredBalances]
        .filter((b) => b.netBalance < 0)
        .sort((a, b) => a.netBalance - b.netBalance)
        .slice(0, 3),
    [filteredBalances],
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Filter Bar */}
      <section
        aria-label="Filter Data Dashboard"
        className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Tahun Ajaran"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-card font-body text-body-sm text-light-on-surface py-1.5 pl-3 pr-8 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            <option value="TP 2026/2027">TP 2026/2027</option>
            <option value="TP 2025/2026">TP 2025/2026</option>
          </select>
          <select
            aria-label="Semester"
            value={semester}
            onChange={(e) => setSemester(e.target.value as 'Semester Ganjil' | 'Semester Genap')}
            className="rounded-md border border-light-outline-variant bg-light-surface-card font-body text-body-sm text-light-on-surface py-1.5 pl-3 pr-8 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            <option value="Semester Ganjil">Semester Ganjil</option>
            <option value="Semester Genap">Semester Genap</option>
          </select>
          <select
            aria-label="Kelas"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-card font-body text-body-sm text-light-on-surface py-1.5 pl-3 pr-8 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {CLASS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <select
            aria-label="Kamar Asrama"
            value={selectedDorm}
            onChange={(e) => setSelectedDorm(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-card font-body text-body-sm text-light-on-surface py-1.5 pl-3 pr-8 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {DORM_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {(isFiltered || isHistoricalYear) && (
            <button
              type="button"
              onClick={() => {
                setAcademicYear(state.settings.academicYear);
                setSemester(state.settings.semester);
                setSelectedClass('Semua Kelas');
                setSelectedDorm('Semua Kamar');
              }}
              className="text-label-sm text-light-primary hover:underline px-2 py-1"
            >
              Reset filter
            </button>
          )}
        </div>
        <div className="flex items-center gap-gutter-xs text-light-on-surface-variant">
          <Calendar className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-body text-body-sm">
            Periode:{' '}
            {semester === 'Semester Ganjil' ? state.settings.periodLabel : '1 Jan – 25 Jun 2027'}
          </span>
        </div>
      </section>

      {/* Primary KPI Cards */}
      <section
        aria-label="Statistik Utama"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        {/* KPI 1 */}
        <article className="h-full bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Siswa / Santri Aktif
            </h2>
            <span className="w-9 h-9 rounded-md bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>
          <p className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
            {formatNumberID(kpiStudents)}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant text-balance">
            {isFiltered
              ? `Menampilkan data terfilter (${selectedClass})`
              : `${state.settings.activeClassCount} kelas · ${state.settings.activeDormCount} kamar asrama aktif`}
          </p>
        </article>

        {/* KPI 2 */}
        <article className="h-full bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Total Reward Disetujui
            </h2>
            <span className="w-9 h-9 rounded-md bg-light-success-container text-light-success flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>
          <div className="flex flex-wrap items-baseline gap-gutter-sm">
            <p className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
              {formatNumberID(kpiRewardCount)}
            </p>
            <span className="font-label text-label-md text-light-success tabular-nums min-w-0">
              +{formatNumberID(kpiRewardPoints)} poin
            </span>
          </div>
          <p className="font-body text-body-sm text-light-success">Naik 14% dibanding bulan lalu</p>
        </article>

        {/* KPI 3 */}
        <article className="h-full bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Pelanggaran Tercatat
            </h2>
            <span className="w-9 h-9 rounded-md bg-light-error-container text-light-error flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>
          <div className="flex flex-wrap items-baseline gap-gutter-sm">
            <p className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
              {formatNumberID(kpiPunishCount)}
            </p>
            <span className="font-label text-label-md text-light-error tabular-nums min-w-0">
              -{formatNumberID(kpiPunishPoints)} poin
            </span>
          </div>
          <p className="font-body text-body-sm text-light-success">
            Turun 8% setelah program pembinaan
          </p>
        </article>

        {/* KPI 4 */}
        <button
          type="button"
          onClick={() =>
            setActiveRoute(pendingRewardCount >= pendingPunishmentCount ? 'transaksi-reward' : 'transaksi-punishment')
          }
          className="h-full text-left bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm hover:border-light-primary/40 transition-colors"
        >
          <header className="w-full flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-md text-light-on-surface-variant">
              Antrean Verifikasi
            </h2>
            <span className="w-9 h-9 rounded-md bg-light-warning-container text-light-warning flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" aria-hidden="true" />
            </span>
          </header>
          <p className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface tabular-nums">
            {formatNumberID(totalPendingQueue)}
          </p>
          <p className="font-body text-body-sm text-light-warning">
            {pendingRewardCount} pengajuan reward · {pendingPunishmentCount} laporan pelanggaran
          </p>
        </button>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Monthly Trend Chart (7 cols) */}
        <article className="lg:col-span-7 bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Tren Reward &amp; Punishment Bulanan
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Perbandingan jumlah transaksi terverifikasi Juli – Desember 2026
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-3 h-3 rounded-sm bg-light-primary inline-block" /> Reward
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                <span className="w-3 h-3 rounded-sm bg-muted-gold inline-block" /> Punishment
              </span>
            </div>
          </header>

          {/* Bar Chart Visualization */}
          <div className="pt-gutter-md">
            <div className="grid grid-cols-6 gap-gutter-sm items-end h-52 border-b border-light-outline-variant pb-gutter-sm px-gutter-sm">
              {scaledMonthly.map((item, idx) => {
                const rewardPct = Math.max(6, Math.round((item.reward / maxBarValue) * 100));
                const punishPct =
                  item.punishment > 0 ? Math.max(5, Math.round((item.punishment / maxBarValue) * 100)) : 0;
                const isHovered = hoveredMonth === idx;
                return (
                  <div
                    key={item.month}
                    onMouseEnter={() => setHoveredMonth(idx)}
                    onMouseLeave={() => setHoveredMonth(null)}
                    className="relative flex flex-col items-center justify-end gap-1 h-full group"
                  >
                    {isHovered && (
                      <div className="absolute -top-9 z-10 bg-dark-charcoal text-pure-white text-[11px] rounded-md px-2.5 py-1 shadow-md whitespace-nowrap pointer-events-none tabular-nums">
                        {item.month}: +{item.reward} / -{item.punishment}
                      </div>
                    )}
                    <div className="flex items-end gap-1.5 h-40 w-full justify-center">
                      <div
                        className={`w-5 sm:w-7 rounded-t-sm bg-light-primary transition-opacity duration-150 ${
                          hoveredMonth !== null && !isHovered ? 'opacity-65' : 'opacity-100'
                        }`}
                        style={{ height: `${rewardPct}%` }}
                        title={`Reward ${item.month}: ${item.reward}`}
                      />
                      <div
                        className={`w-5 sm:w-7 rounded-t-sm bg-muted-gold transition-opacity duration-150 ${
                          hoveredMonth !== null && !isHovered ? 'opacity-65' : 'opacity-100'
                        }`}
                        style={{ height: `${punishPct}%` }}
                        title={`Punishment ${item.month}: ${item.punishment}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-6 gap-gutter-sm pt-gutter-sm text-center">
              {scaledMonthly.map((item) => (
                <span key={item.month} className="font-label text-label-sm text-light-on-surface-variant">
                  {item.month}
                </span>
              ))}
            </div>
          </div>
        </article>

        {/* Category Distribution (5 cols) */}
        <article className="lg:col-span-5 bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md">
          <header className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-lg text-light-on-surface">Distribusi Kategori</h2>
              <div
                role="tablist"
                className="inline-flex rounded-md bg-light-surface p-1 border border-light-outline-variant shrink-0"
              >
                <button
                  role="tab"
                  aria-selected={categoryTab === 'reward'}
                  type="button"
                  onClick={() => setCategoryTab('reward')}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm transition-colors whitespace-nowrap ${
                    categoryTab === 'reward'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Reward
                </button>
                <button
                  role="tab"
                  aria-selected={categoryTab === 'punishment'}
                  type="button"
                  onClick={() => setCategoryTab('punishment')}
                  className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm transition-colors whitespace-nowrap ${
                    categoryTab === 'punishment'
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  Pelanggaran
                </button>
              </div>
            </div>
          </header>

          {categoryTab === 'reward' ? (
            <div className="flex flex-col gap-gutter-md">
              {rewardBarConfig.map(({ key, color }) => {
                const count = Math.round(rewardCategories[key] * scaleFactor);
                const pct = Math.round((rewardCategories[key] / rewardTotalForBars) * 100);
                return (
                  <div key={key} className="flex flex-col gap-1">
                    <div className="flex justify-between gap-2 text-body-sm">
                      <span className="font-body text-body-sm text-light-on-surface">{key}</span>
                      <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                        {pct}% ({formatNumberID(count)})
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface overflow-hidden">
                      <div className={`h-2.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {punishmentBarConfig.map(({ key, color }) => {
                const count = Math.round(punishmentCategories[key] * scaleFactor);
                const pct = Math.round((punishmentCategories[key] / punishmentTotalForBars) * 100);
                return (
                  <div key={key} className="flex flex-col gap-1">
                    <div className="flex justify-between gap-2 text-body-sm">
                      <span className="font-body text-body-sm text-light-on-surface">{key}</span>
                      <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                        {pct}% ({formatNumberID(count)})
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface overflow-hidden">
                      <div className={`h-2.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      {/* Bottom Lists Row */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
        {/* Top Reward Students */}
        <article className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">Siswa / Santri Teladan</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Akumulasi poin reward tertinggi (tampilan internal)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('penghargaan')}
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
            >
              Lihat semua
            </button>
          </header>

          <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
                  >
                    Nama
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
                  >
                    Kelas / Kamar
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right"
                  >
                    Saldo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {topStudents.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-gutter-md py-6 text-center text-body-sm text-light-on-surface-variant">
                      Tidak ada siswa pada filter yang dipilih.
                    </td>
                  </tr>
                ) : (
                  topStudents.map((b) => (
                    <tr
                      key={b.student.id}
                      onClick={() => onSelectStudent(b.student.id)}
                      className="hover:bg-light-surface/60 cursor-pointer transition-colors"
                    >
                      <td className="px-gutter-md py-3">
                        <span className="font-body text-body-md text-light-on-surface font-medium">
                          {b.student.name}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3">
                        <span className="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
                          {b.student.className} · {SHORT_DORM_LABEL(b.student.dormName)}
                        </span>
                      </td>
                      <td className="px-gutter-md py-3 text-right">
                        <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-light-success-container text-light-on-success-container font-label text-label-sm tabular-nums">
                          {formatSignedPoints(b.netBalance)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>

        {/* Needs Guidance / Attention */}
        <article className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">Membutuhkan Pembinaan</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Prioritas pendampingan wali kelas, musyrif, dan tim BK
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('pembinaan')}
              className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
            >
              Kelola
            </button>
          </header>

          <div className="bg-light-surface-cream text-light-on-surface-cream rounded-md border border-muted-gold/30 px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
            <HeartHandshake className="w-[18px] h-[18px] text-light-secondary shrink-0" aria-hidden="true" />
            <p className="font-body text-body-sm text-light-on-surface-cream">
              Pembinaan bersifat dialogis dan rahasia; catatan konseling hanya dapat diakses petugas
              berwenang.
            </p>
          </div>

          <div className="w-full overflow-x-auto rounded-md border border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface border-b border-light-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
                  >
                    Nama
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant"
                  >
                    Level
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right"
                  >
                    Saldo
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {guidanceStudents.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-gutter-md py-6 text-center text-body-sm text-light-on-surface-variant">
                      Tidak ada siswa dengan saldo negatif pada filter ini.
                    </td>
                  </tr>
                ) : (
                  guidanceStudents.map((b) => {
                    const isBK = b.netBalance <= state.settings.thresholdBK;
                    return (
                      <tr
                        key={b.student.id}
                        onClick={() => onSelectStudent(b.student.id)}
                        className="hover:bg-light-surface/60 cursor-pointer transition-colors"
                      >
                        <td className="px-gutter-md py-3">
                          <span className="font-body text-body-md text-light-on-surface font-medium">
                            {b.student.name}
                          </span>
                        </td>
                        <td className="px-gutter-md py-3">
                          <span
                            className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${
                              isBK
                                ? 'bg-light-error-container text-light-on-error-container'
                                : 'bg-light-warning-container text-light-on-warning-container'
                            }`}
                          >
                            {isBK ? 'Pembinaan BK' : 'Perlu Perhatian'}
                          </span>
                        </td>
                        <td className="px-gutter-md py-3 text-right">
                          <span
                            className={`font-body text-body-md font-medium tabular-nums ${
                              isBK ? 'text-light-error' : 'text-light-warning'
                            }`}
                          >
                            {formatSignedPoints(b.netBalance)}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
}
