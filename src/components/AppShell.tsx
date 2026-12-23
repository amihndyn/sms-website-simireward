import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  Calculator,
  Flag,
  Gavel,
  GraduationCap,
  HeartHandshake,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PlusCircle,
  Settings,
  ShieldCheck,
  ThumbsUp,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { useSimrap } from '../context/SimrapContext';
import type { RouteId } from '../types/simrap';

const ROUTE_META: Record<RouteId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Utama',
    subtitle: 'Ringkasan kedisiplinan & pembinaan',
  },
  siswa: {
    title: 'Data Siswa/Santri',
    subtitle: 'Direktori siswa, kelas, kamar asrama, dan kontak wali',
  },
  pengguna: {
    title: 'Data Pengguna',
    subtitle: 'Kelola akun internal, peran, dan status akses lembaga',
  },
  'master-reward': {
    title: 'Master Reward',
    subtitle: 'Katalog perilaku positif, prestasi, dan bobot poin apresiasi',
  },
  'master-punishment': {
    title: 'Master Punishment',
    subtitle: 'Katalog tata tertib, kategori pelanggaran, dan bobot poin',
  },
  'transaksi-reward': {
    title: 'Transaksi Reward',
    subtitle: 'Verifikasi pengajuan prestasi, ibadah, dan akhlak siswa',
  },
  'transaksi-punishment': {
    title: 'Transaksi Punishment',
    subtitle: 'Verifikasi berjenjang laporan pelanggaran tata tertib',
  },
  'akumulasi-poin': {
    title: 'Akumulasi Poin',
    subtitle: 'Rekapitulasi saldo poin reward, pelanggaran, dan klasifikasi',
  },
  pembinaan: {
    title: 'Pembinaan',
    subtitle: 'Pendampingan dialogis oleh wali kelas, musyrif, dan tim BK',
  },
  klarifikasi: {
    title: 'Klarifikasi',
    subtitle: 'Ruang hak jawab dan sanggahan siswa atau orang tua/wali',
  },
  penghargaan: {
    title: 'Penghargaan',
    subtitle: 'Penerbitan sertifikat apresiasi siswa/santri teladan',
  },
  laporan: {
    title: 'Laporan',
    subtitle: 'Rekap kedisiplinan periode dan unduh data CSV / cetak',
  },
  pengaturan: {
    title: 'Pengaturan Sistem',
    subtitle: 'Konfigurasi lembaga, tahun pelajaran, dan ambang pembinaan',
  },
  'audit-log': {
    title: 'Audit Log',
    subtitle: 'Jejak aktivitas verifikasi, perubahan data, dan akses pengguna',
  },
};

interface AppShellProps {
  onOpenTransaction: (type: 'reward' | 'punishment') => void;
  children: React.ReactNode;
}

export function AppShell({ onOpenTransaction, children }: AppShellProps) {
  const {
    state,
    activeRoute,
    setActiveRoute,
    pendingRewardCount,
    pendingPunishmentCount,
    pendingClarificationCount,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    logout,
  } = useSimrap();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: Array<{
    id: RouteId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    badgeTone?: 'muted' | 'gold';
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'siswa', label: 'Data Siswa/Santri', icon: GraduationCap },
    { id: 'pengguna', label: 'Data Pengguna', icon: UserCog },
    { id: 'master-reward', label: 'Master Reward', icon: Award },
    { id: 'master-punishment', label: 'Master Punishment', icon: Gavel },
    {
      id: 'transaksi-reward',
      label: 'Transaksi Reward',
      icon: ThumbsUp,
      badge: pendingRewardCount,
      badgeTone: 'muted',
    },
    {
      id: 'transaksi-punishment',
      label: 'Transaksi Punishment',
      icon: Flag,
      badge: pendingPunishmentCount,
      badgeTone: 'gold',
    },
    { id: 'akumulasi-poin', label: 'Akumulasi Poin', icon: Calculator },
    { id: 'pembinaan', label: 'Pembinaan', icon: HeartHandshake },
    {
      id: 'klarifikasi',
      label: 'Klarifikasi',
      icon: MessageSquareText,
      badge: pendingClarificationCount,
      badgeTone: 'muted',
    },
    { id: 'penghargaan', label: 'Penghargaan', icon: Users },
    { id: 'laporan', label: 'Laporan', icon: BarChart3 },
    { id: 'pengaturan', label: 'Pengaturan Sistem', icon: Settings },
    { id: 'audit-log', label: 'Audit Log', icon: History },
  ];

  const meta = ROUTE_META[activeRoute];
  const shortSemester = state.settings.semester.replace('Semester ', '');

  const handleNavigate = (route: RouteId) => {
    setActiveRoute(route);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface font-body">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-dark-charcoal/40 z-30 lg:hidden no-print"
          aria-hidden="true"
        />
      )}

      {/* Persistent Left Sidebar (Super Admin) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-light-primary text-light-on-primary flex flex-col justify-between transform transition-transform duration-200 ease-out lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen shrink-0 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="px-gutter-lg py-gutter-lg border-b border-light-on-primary/15 flex items-center justify-between gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="flex items-center gap-gutter-sm text-left"
            >
              <div className="w-9 h-9 rounded-md bg-muted-gold text-on-muted-gold flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="font-title text-title-lg text-light-on-primary leading-none">SIMRAP</p>
                <p className="font-label text-label-sm text-light-on-primary/70 mt-0.5">
                  Pembinaan Karakter
                </p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-primary/80 hover:bg-light-on-primary/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav
            aria-label="Navigasi Utama"
            className="px-gutter-md py-gutter-md flex flex-col gap-1 overflow-y-auto flex-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-2 rounded-md font-label text-label-md transition-colors duration-150 text-left ${
                    isActive
                      ? 'bg-muted-gold text-on-muted-gold font-medium'
                      : 'text-light-on-primary/85 hover:bg-light-on-primary/10'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm min-w-0">
                    <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full font-label text-label-sm tabular-nums shrink-0 ${
                        isActive
                          ? 'bg-light-primary text-light-on-primary'
                          : item.badgeTone === 'gold'
                            ? 'bg-muted-gold text-on-muted-gold'
                            : 'bg-light-on-primary/20 text-light-on-primary'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="px-gutter-lg py-gutter-md border-t border-light-on-primary/15 shrink-0">
          <p className="font-body text-body-sm text-light-on-primary/70">SIMRAP v1.0 · Mode Simulasi</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-light-surface-card border-b border-light-outline-variant px-gutter-md sm:px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md no-print">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-light-outline-variant text-light-on-surface hover:bg-light-surface shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-light-primary truncate">{meta.title}</h1>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                {meta.subtitle} · {state.settings.academicYear} ({shortSemester})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0">
            {/* Quick Actions */}
            <div className="hidden md:flex items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => onOpenTransaction('punishment')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-md bg-light-surface-card text-light-primary border border-light-outline-variant font-label text-label-md hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
              >
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                <span>Catat Pelanggaran</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenTransaction('reward')}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-navy-blue/90 transition-colors whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-4 h-4" aria-hidden="true" />
                <span>Catat Reward</span>
              </button>
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                aria-label={`Notifikasi (${unreadNotificationCount} belum dibaca)`}
                className="relative inline-flex items-center justify-center w-10 h-10 rounded-full text-light-on-surface-variant hover:bg-light-surface transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-light-error" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-light-surface-card rounded-lg border border-light-outline-variant shadow-lg z-30 overflow-hidden">
                  <div className="px-4 py-3 border-b border-light-outline-variant flex items-center justify-between">
                    <p className="font-title text-title-md text-light-on-surface">
                      Notifikasi ({unreadNotificationCount})
                    </p>
                    {unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-label-sm text-light-primary hover:underline"
                      >
                        Tandai semua dibaca
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-light-outline-variant">
                    {state.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setActiveRoute(n.targetRoute);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-light-surface/70 transition-colors ${
                          n.read ? 'opacity-70' : 'bg-light-primary-container/30'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-label-md text-light-on-surface font-medium">{n.title}</p>
                          <span className="text-[11px] text-light-on-surface-variant whitespace-nowrap">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-body-sm text-light-on-surface-variant mt-0.5">{n.message}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative pl-gutter-sm border-l border-light-outline-variant" ref={profileRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((prev) => !prev);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-gutter-sm rounded-md py-1 px-1.5 hover:bg-light-surface transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-headline text-label-md shrink-0">
                  {state.currentUser.initials}
                </div>
                <div className="hidden md:block">
                  <p className="font-label text-label-md text-light-on-surface leading-tight whitespace-nowrap">
                    {state.currentUser.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant leading-tight">
                    {state.currentUser.role}
                  </p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-light-surface-card rounded-lg border border-light-outline-variant shadow-lg z-30 py-1.5">
                  <div className="px-4 py-2 border-b border-light-outline-variant">
                    <p className="text-label-md text-light-on-surface font-medium truncate">
                      {state.currentUser.name}
                    </p>
                    <p className="text-body-sm text-light-on-surface-variant truncate">
                      {state.currentUser.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRoute('pengaturan');
                      setProfileOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-body-sm text-light-on-surface hover:bg-light-surface flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4 text-light-on-surface-variant" />
                    Pengaturan Sistem
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="w-full px-4 py-2 text-left text-body-sm text-light-error hover:bg-light-error-container/50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar dari Sistem
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-gutter-md sm:p-gutter-lg flex flex-col gap-gutter-lg max-w-[1440px] w-full mx-auto flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
