import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';

export function AuditLogView() {
  const { state } = useSimrap();
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('Semua Modul');

  const modules = useMemo(() => {
    const set = new Set(state.auditLogs.map((l) => l.module));
    return ['Semua Modul', ...Array.from(set)];
  }, [state.auditLogs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.auditLogs.filter((l) => {
      if (moduleFilter !== 'Semua Modul' && l.module !== moduleFilter) return false;
      if (q && !`${l.actor} ${l.module} ${l.action} ${l.detail}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.auditLogs, search, moduleFilter]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant p-gutter-md flex flex-wrap items-center gap-gutter-sm">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari aktor, aksi, atau rincian..."
            className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-9 pr-3 py-1.5 text-body-sm focus:outline-none focus:border-light-primary"
          />
        </div>
        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="rounded-md border border-light-outline-variant bg-light-surface-card py-1.5 pl-3 pr-8 text-body-sm focus:outline-none focus:border-light-primary"
        >
          {modules.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </section>

      <section className="bg-light-surface-card rounded-lg border border-light-outline-variant shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface border-b border-light-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Waktu</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Pengguna</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Modul</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Aksi</th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-gutter-md py-10 text-center text-body-sm text-light-on-surface-variant">
                    Tidak ada catatan audit pada filter ini.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-light-surface/50">
                    <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="px-gutter-md py-3">
                      <p className="text-body-sm font-medium text-light-on-surface">{entry.actor}</p>
                      <p className="text-body-sm text-light-on-surface-variant">{entry.role}</p>
                    </td>
                    <td className="px-gutter-md py-3 text-body-sm text-light-primary whitespace-nowrap">
                      {entry.module}
                    </td>
                    <td className="px-gutter-md py-3 text-body-sm font-medium text-light-on-surface whitespace-nowrap">
                      {entry.action}
                    </td>
                    <td className="px-gutter-md py-3 text-body-sm text-light-on-surface-variant">
                      {entry.detail}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
