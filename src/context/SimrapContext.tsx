import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedState } from '../data/seedData';
import type {
  AppUser,
  AwardRecord,
  CatalogItem,
  ClarificationStatus,
  GuidanceCase,
  GuidanceLevel,
  GuidanceStatus,
  PointTransaction,
  PunishmentCategory,
  RewardCategory,
  RouteId,
  SimrapState,
  Student,
  SystemSettings,
  ToastMessage,
  TransactionStatus,
} from '../types/simrap';

const STORAGE_KEY = 'simrap_state_v1';

function formatNowTimestamp(): string {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}, ${hh}:${mm}`;
}

function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getInitials(name: string): string {
  const clean = name.replace(/^(Ust\.|Usth\.|Drs\.|H\.|Bpk\.|Ibu)\s+/gi, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function loadState(): SimrapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as SimrapState;
    if (!parsed || !Array.isArray(parsed.students) || !parsed.settings) {
      return createSeedState();
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

export interface StudentBalance {
  student: Student;
  rewardPoints: number;
  punishmentPoints: number;
  netBalance: number;
  rewardCount: number;
  punishmentCount: number;
  statusLabel: 'Teladan' | 'Baik' | 'Perlu Perhatian' | 'Pembinaan BK' | 'Evaluasi Pimpinan';
}

interface SimrapContextValue {
  state: SimrapState;
  activeRoute: RouteId;
  setActiveRoute: (route: RouteId) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;

  // Derived metrics
  pendingRewardCount: number;
  pendingPunishmentCount: number;
  pendingClarificationCount: number;
  unreadNotificationCount: number;
  totalApprovedRewardCount: number;
  totalApprovedRewardPoints: number;
  totalApprovedPunishmentCount: number;
  totalApprovedPunishmentPoints: number;
  studentBalances: StudentBalance[];
  getStudentById: (id: string) => Student | undefined;
  getStudentBalance: (id: string) => StudentBalance | undefined;
  monthlyTrends: SimrapState['monthlyBaseline'];
  rewardCategories: Record<RewardCategory, number>;
  punishmentCategories: Record<PunishmentCategory, number>;

  // Auth
  login: (email: string, password: string, remember: boolean) => { ok: boolean; message: string };
  logout: () => void;

  // Students CRUD
  addStudent: (data: Omit<Student, 'id' | 'baseRewardPoints' | 'basePunishmentPoints'>) => void;
  updateStudent: (id: string, data: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // Users CRUD
  addUser: (data: Omit<AppUser, 'id' | 'initials' | 'lastLogin'>) => void;
  updateUser: (id: string, data: Partial<AppUser>) => void;
  toggleUserActive: (id: string) => void;

  // Catalog CRUD
  addCatalogItem: (data: Omit<CatalogItem, 'id'>) => void;
  updateCatalogItem: (id: string, data: Partial<CatalogItem>) => void;
  deleteCatalogItem: (id: string) => void;

  // Transactions
  addTransaction: (data: {
    type: 'reward' | 'punishment';
    studentId: string;
    catalogItemId: string;
    date: string;
    notes: string;
    evidenceNote?: string;
  }) => void;
  verifyTransaction: (id: string, decision: Exclude<TransactionStatus, 'Menunggu'>) => void;

  // Guidance
  addGuidanceCase: (data: {
    studentId: string;
    level: GuidanceLevel;
    assignedTo: string;
    scheduledDate: string;
    reason: string;
  }) => void;
  updateGuidanceStatus: (id: string, status: GuidanceStatus) => void;
  addGuidanceNote: (caseId: string, summary: string, confidential: boolean) => void;

  // Clarifications
  resolveClarification: (id: string, status: Exclude<ClarificationStatus, 'Menunggu'>, response: string) => void;

  // Awards
  issueAward: (data: { studentId: string; title: string; category: string }) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Settings & Reset
  updateSettings: (patch: Partial<SystemSettings>) => void;
  resetDemoData: () => void;
}

const SimrapContext = createContext<SimrapContextValue | null>(null);

export function SimrapProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<SimrapState>(() => loadState());
  const [activeRoute, setActiveRoute] = useState<RouteId>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const appendAudit = (
    prev: SimrapState,
    module: string,
    action: string,
    detail: string,
  ): SimrapState['auditLogs'] => [
    {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: formatNowTimestamp(),
      actor: prev.currentUser.name,
      role: prev.currentUser.role,
      module,
      action,
      detail,
    },
    ...prev.auditLogs.slice(0, 99),
  ];

  const login = useCallback((email: string, password: string) => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !password) {
      return { ok: false, message: 'Harap isi email lembaga dan kata sandi terlebih dahulu.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { ok: false, message: 'Format email lembaga tidak valid.' };
    }
    if (password.length < 4) {
      return { ok: false, message: 'Kata sandi minimal 4 karakter.' };
    }

    setState((prev) => {
      const matched = prev.users.find((u) => u.email.toLowerCase() === trimmed);
      const user: AppUser = matched
        ? { ...matched, lastLogin: formatNowTimestamp() }
        : {
            id: 'usr-1',
            name: prev.currentUser.name,
            email: trimmed,
            role: 'Super Admin',
            unit: 'Pimpinan & Tata Usaha',
            initials: getInitials(prev.currentUser.name),
            active: true,
            lastLogin: formatNowTimestamp(),
          };
      return {
        ...prev,
        isAuthenticated: true,
        currentUser: user,
        auditLogs: [
          {
            id: `log-${Date.now()}`,
            timestamp: formatNowTimestamp(),
            actor: user.name,
            role: user.role,
            module: 'Autentikasi',
            action: 'Masuk Sistem',
            detail: `Berhasil masuk menggunakan ${user.email}.`,
          },
          ...prev.auditLogs.slice(0, 99),
        ],
      };
    });
    setActiveRoute('dashboard');
    return {
      ok: true,
      message: `Validasi berhasil untuk ${trimmed}. Mengarahkan ke Dashboard sesuai hak akses...`,
    };
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
      auditLogs: appendAudit(prev, 'Autentikasi', 'Keluar Sistem', `Sesi ${prev.currentUser.email} berakhir.`),
    }));
    pushToast('Anda telah keluar dari sistem SIMRAP.', 'info');
  }, [pushToast]);

  const addStudent = useCallback(
    (data: Omit<Student, 'id' | 'baseRewardPoints' | 'basePunishmentPoints'>) => {
      setState((prev) => {
        const newStudent: Student = {
          ...data,
          id: `stu-${Date.now()}`,
          baseRewardPoints: 0,
          basePunishmentPoints: 0,
        };
        return {
          ...prev,
          students: [newStudent, ...prev.students],
          settings: {
            ...prev.settings,
            totalBaselineStudents: prev.settings.totalBaselineStudents + 1,
          },
          auditLogs: appendAudit(prev, 'Data Siswa/Santri', 'Tambah Siswa', `Menambahkan ${newStudent.name} (${newStudent.className}).`),
        };
      });
      pushToast(`Data siswa ${data.name} berhasil ditambahkan.`);
    },
    [pushToast],
  );

  const updateStudent = useCallback(
    (id: string, data: Partial<Student>) => {
      setState((prev) => {
        const target = prev.students.find((s) => s.id === id);
        if (!target) return prev;
        return {
          ...prev,
          students: prev.students.map((s) => (s.id === id ? { ...s, ...data } : s)),
          auditLogs: appendAudit(prev, 'Data Siswa/Santri', 'Perbarui Siswa', `Memperbarui profil ${data.name ?? target.name}.`),
        };
      });
      pushToast('Perubahan data siswa berhasil disimpan.');
    },
    [pushToast],
  );

  const deleteStudent = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.students.find((s) => s.id === id);
        if (!target) return prev;
        return {
          ...prev,
          students: prev.students.filter((s) => s.id !== id),
          settings: {
            ...prev.settings,
            totalBaselineStudents: Math.max(0, prev.settings.totalBaselineStudents - 1),
          },
          auditLogs: appendAudit(prev, 'Data Siswa/Santri', 'Hapus Siswa', `Menghapus data ${target.name}.`),
        };
      });
      pushToast('Data siswa telah dihapus.', 'warning');
    },
    [pushToast],
  );

  const addUser = useCallback(
    (data: Omit<AppUser, 'id' | 'initials' | 'lastLogin'>) => {
      setState((prev) => {
        const newUser: AppUser = {
          ...data,
          id: `usr-${Date.now()}`,
          initials: getInitials(data.name),
          lastLogin: 'Belum pernah',
        };
        return {
          ...prev,
          users: [...prev.users, newUser],
          auditLogs: appendAudit(prev, 'Data Pengguna', 'Tambah Pengguna', `Menambahkan akun ${newUser.name} (${newUser.role}).`),
        };
      });
      pushToast(`Akun ${data.name} berhasil ditambahkan.`);
    },
    [pushToast],
  );

  const updateUser = useCallback(
    (id: string, data: Partial<AppUser>) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === id ? { ...u, ...data, initials: data.name ? getInitials(data.name) : u.initials } : u,
        ),
        auditLogs: appendAudit(prev, 'Data Pengguna', 'Perbarui Pengguna', `Memperbarui akun pengguna ID ${id}.`),
      }));
      pushToast('Data pengguna berhasil diperbarui.');
    },
    [pushToast],
  );

  const toggleUserActive = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.users.find((u) => u.id === id);
        if (!target) return prev;
        const nextActive = !target.active;
        return {
          ...prev,
          users: prev.users.map((u) => (u.id === id ? { ...u, active: nextActive } : u)),
          auditLogs: appendAudit(
            prev,
            'Data Pengguna',
            nextActive ? 'Aktifkan Akun' : 'Nonaktifkan Akun',
            `${target.name} kini ${nextActive ? 'aktif' : 'nonaktif'}.`,
          ),
        };
      });
      pushToast('Status akun pengguna diperbarui.', 'info');
    },
    [pushToast],
  );

  const addCatalogItem = useCallback(
    (data: Omit<CatalogItem, 'id'>) => {
      setState((prev) => ({
        ...prev,
        catalog: [{ ...data, id: `cat-${Date.now()}` }, ...prev.catalog],
        auditLogs: appendAudit(
          prev,
          data.type === 'reward' ? 'Master Reward' : 'Master Punishment',
          'Tambah Item',
          `Menambahkan ${data.code}: ${data.title} (${data.points} poin).`,
        ),
      }));
      pushToast(`Item "${data.title}" berhasil ditambahkan.`);
    },
    [pushToast],
  );

  const updateCatalogItem = useCallback(
    (id: string, data: Partial<CatalogItem>) => {
      setState((prev) => {
        const target = prev.catalog.find((c) => c.id === id);
        if (!target) return prev;
        return {
          ...prev,
          catalog: prev.catalog.map((c) => (c.id === id ? { ...c, ...data } : c)),
          auditLogs: appendAudit(
            prev,
            target.type === 'reward' ? 'Master Reward' : 'Master Punishment',
            'Perbarui Item',
            `Memperbarui ${target.code}: ${data.title ?? target.title}.`,
          ),
        };
      });
      pushToast('Item master berhasil diperbarui.');
    },
    [pushToast],
  );

  const deleteCatalogItem = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.catalog.find((c) => c.id === id);
        if (!target) return prev;
        return {
          ...prev,
          catalog: prev.catalog.filter((c) => c.id !== id),
          auditLogs: appendAudit(
            prev,
            target.type === 'reward' ? 'Master Reward' : 'Master Punishment',
            'Hapus Item',
            `Menghapus ${target.code}: ${target.title}.`,
          ),
        };
      });
      pushToast('Item master telah dihapus.', 'warning');
    },
    [pushToast],
  );

  const addTransaction = useCallback(
    (data: {
      type: 'reward' | 'punishment';
      studentId: string;
      catalogItemId: string;
      date: string;
      notes: string;
      evidenceNote?: string;
    }) => {
      setState((prev) => {
        const student = prev.students.find((s) => s.id === data.studentId);
        const item = prev.catalog.find((c) => c.id === data.catalogItemId);
        if (!student || !item) return prev;

        const requiresApproval =
          data.type === 'reward'
            ? prev.settings.requireVerificationReward
            : prev.settings.requireVerificationPunishment;

        const trx: PointTransaction = {
          id: `trx-${data.type === 'reward' ? 'r' : 'p'}-${Date.now()}`,
          type: data.type,
          studentId: data.studentId,
          catalogItemId: data.catalogItemId,
          title: item.title,
          category: item.category,
          points: item.points,
          date: data.date || todayISO(),
          reportedBy: prev.currentUser.name,
          status: requiresApproval ? 'Menunggu' : 'Disetujui',
          notes: data.notes,
          evidenceNote: data.evidenceNote,
          verifiedBy: requiresApproval ? undefined : prev.currentUser.name,
          verifiedAt: requiresApproval ? undefined : formatNowTimestamp(),
          isLiveDelta: true,
        };

        return {
          ...prev,
          transactions: [trx, ...prev.transactions],
          notifications: requiresApproval
            ? [
                {
                  id: `ntf-${Date.now()}`,
                  title: data.type === 'reward' ? 'Pengajuan Reward Baru' : 'Laporan Pelanggaran Baru',
                  message: `${student.name} — ${item.title} (${data.type === 'reward' ? '+' : '-'}${item.points} poin).`,
                  time: 'Baru saja',
                  read: false,
                  targetRoute: data.type === 'reward' ? 'transaksi-reward' : 'transaksi-punishment',
                  tone: data.type === 'reward' ? 'info' : 'warning',
                },
                ...prev.notifications.slice(0, 19),
              ]
            : prev.notifications,
          auditLogs: appendAudit(
            prev,
            data.type === 'reward' ? 'Transaksi Reward' : 'Transaksi Punishment',
            requiresApproval ? 'Catat Pengajuan' : 'Catat Langsung Disetujui',
            `${student.name}: ${item.title} (${data.type === 'reward' ? '+' : '-'}${item.points} poin).`,
          ),
        };
      });
      pushToast(
        data.type === 'reward'
          ? 'Catatan reward berhasil disimpan ke sistem.'
          : 'Laporan pelanggaran berhasil dicatat ke sistem.',
      );
    },
    [pushToast],
  );

  const verifyTransaction = useCallback(
    (id: string, decision: Exclude<TransactionStatus, 'Menunggu'>) => {
      setState((prev) => {
        const target = prev.transactions.find((t) => t.id === id);
        if (!target) return prev;
        const student = prev.students.find((s) => s.id === target.studentId);
        return {
          ...prev,
          transactions: prev.transactions.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status: decision,
                  verifiedBy: prev.currentUser.name,
                  verifiedAt: formatNowTimestamp(),
                }
              : t,
          ),
          auditLogs: appendAudit(
            prev,
            target.type === 'reward' ? 'Transaksi Reward' : 'Transaksi Punishment',
            `Status: ${decision}`,
            `${student?.name ?? 'Siswa'} — ${target.title} (${target.type === 'reward' ? '+' : '-'}${target.points} poin).`,
          ),
        };
      });
      pushToast(
        decision === 'Disetujui'
          ? 'Transaksi disetujui dan poin telah diperbarui.'
          : `Transaksi ditandai sebagai ${decision}.`,
        decision === 'Disetujui' ? 'success' : 'info',
      );
    },
    [pushToast],
  );

  const addGuidanceCase = useCallback(
    (data: {
      studentId: string;
      level: GuidanceLevel;
      assignedTo: string;
      scheduledDate: string;
      reason: string;
    }) => {
      setState((prev) => {
        const student = prev.students.find((s) => s.id === data.studentId);
        const newCase: GuidanceCase = {
          id: `gui-${Date.now()}`,
          studentId: data.studentId,
          level: data.level,
          status: 'Baru',
          assignedTo: data.assignedTo,
          scheduledDate: data.scheduledDate,
          reason: data.reason,
          notes: [],
        };
        return {
          ...prev,
          guidanceCases: [newCase, ...prev.guidanceCases],
          auditLogs: appendAudit(
            prev,
            'Pembinaan',
            'Jadwalkan Pembinaan',
            `Menjadwalkan ${data.level} untuk ${student?.name ?? 'Siswa'} (${data.assignedTo}).`,
          ),
        };
      });
      pushToast('Kasus pembinaan baru berhasil dijadwalkan.');
    },
    [pushToast],
  );

  const updateGuidanceStatus = useCallback(
    (id: string, status: GuidanceStatus) => {
      setState((prev) => {
        const target = prev.guidanceCases.find((g) => g.id === id);
        if (!target) return prev;
        const student = prev.students.find((s) => s.id === target.studentId);
        return {
          ...prev,
          guidanceCases: prev.guidanceCases.map((g) => (g.id === id ? { ...g, status } : g)),
          auditLogs: appendAudit(
            prev,
            'Pembinaan',
            'Ubah Status Pembinaan',
            `${student?.name ?? 'Siswa'} diperbarui ke status ${status}.`,
          ),
        };
      });
      pushToast(`Status pembinaan diperbarui menjadi ${status}.`);
    },
    [pushToast],
  );

  const addGuidanceNote = useCallback(
    (caseId: string, summary: string, confidential: boolean) => {
      setState((prev) => {
        const target = prev.guidanceCases.find((g) => g.id === caseId);
        if (!target) return prev;
        const student = prev.students.find((s) => s.id === target.studentId);
        return {
          ...prev,
          guidanceCases: prev.guidanceCases.map((g) =>
            g.id === caseId
              ? {
                  ...g,
                  notes: [
                    {
                      id: `gn-${Date.now()}`,
                      date: formatNowTimestamp(),
                      author: prev.currentUser.name,
                      summary,
                      confidential,
                    },
                    ...g.notes,
                  ],
                }
              : g,
          ),
          auditLogs: appendAudit(
            prev,
            'Pembinaan',
            'Tambah Catatan Konseling',
            `Catatan ${confidential ? 'rahasia ' : ''}ditambahkan untuk ${student?.name ?? 'Siswa'}.`,
          ),
        };
      });
      pushToast('Catatan konseling berhasil disimpan.');
    },
    [pushToast],
  );

  const resolveClarification = useCallback(
    (id: string, status: Exclude<ClarificationStatus, 'Menunggu'>, response: string) => {
      setState((prev) => {
        const req = prev.clarifications.find((c) => c.id === id);
        if (!req) return prev;
        const student = prev.students.find((s) => s.id === req.studentId);
        const trx = prev.transactions.find((t) => t.id === req.transactionId);

        let updatedStudents = prev.students;
        let updatedTransactions = prev.transactions;

        if (status === 'Diterima' && trx && trx.status === 'Disetujui') {
          updatedTransactions = prev.transactions.map((t) =>
            t.id === trx.id ? { ...t, status: 'Dibatalkan' } : t,
          );
          if (!trx.isLiveDelta && student) {
            updatedStudents = prev.students.map((s) =>
              s.id === student.id
                ? {
                    ...s,
                    basePunishmentPoints: Math.max(0, s.basePunishmentPoints - trx.points),
                  }
                : s,
            );
          }
        }

        return {
          ...prev,
          students: updatedStudents,
          transactions: updatedTransactions,
          clarifications: prev.clarifications.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status,
                  response,
                  resolvedBy: prev.currentUser.name,
                  resolvedAt: formatNowTimestamp(),
                }
              : c,
          ),
          auditLogs: appendAudit(
            prev,
            'Klarifikasi',
            `Klarifikasi ${status}`,
            `Klarifikasi dari ${student?.name ?? 'Siswa'} (${req.transactionId}) dinyatakan ${status}.`,
          ),
        };
      });
      pushToast(
        status === 'Diterima'
          ? 'Klarifikasi diterima dan poin pelanggaran terkait dibatalkan.'
          : 'Klarifikasi telah ditolak dengan tanggapan tertulis.',
        status === 'Diterima' ? 'success' : 'info',
      );
    },
    [pushToast],
  );

  const issueAward = useCallback(
    (data: { studentId: string; title: string; category: string }) => {
      setState((prev) => {
        const student = prev.students.find((s) => s.id === data.studentId);
        if (!student) return prev;
        const deltaReward = prev.transactions
          .filter((t) => t.studentId === student.id && t.type === 'reward' && t.status === 'Disetujui' && t.isLiveDelta)
          .reduce((acc, t) => acc + t.points, 0);
        const deltaPunish = prev.transactions
          .filter((t) => t.studentId === student.id && t.type === 'punishment' && t.status === 'Disetujui' && t.isLiveDelta)
          .reduce((acc, t) => acc + t.points, 0);
        const net = student.baseRewardPoints + deltaReward - (student.basePunishmentPoints + deltaPunish);
        const seq = String(prev.awards.length + 1).padStart(3, '0');
        const award: AwardRecord = {
          id: `awd-${Date.now()}`,
          studentId: data.studentId,
          title: data.title,
          category: data.category,
          period: `${prev.settings.academicYear} (${prev.settings.semester.replace('Semester ', '')})`,
          issuedDate: todayISO(),
          pointsSnapshot: net,
          certificateNumber: `SRT/SIMRAP/2026/XII/${seq}`,
          issuedBy: prev.currentUser.name,
        };
        return {
          ...prev,
          awards: [award, ...prev.awards],
          auditLogs: appendAudit(
            prev,
            'Penghargaan',
            'Terbitkan Sertifikat',
            `Menerbitkan ${award.title} untuk ${student.name} (${award.certificateNumber}).`,
          ),
        };
      });
      pushToast('Sertifikat penghargaan berhasil diterbitkan.');
    },
    [pushToast],
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast('Semua notifikasi telah ditandai dibaca.', 'info');
  }, [pushToast]);

  const updateSettings = useCallback(
    (patch: Partial<SystemSettings>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
        auditLogs: appendAudit(prev, 'Pengaturan Sistem', 'Simpan Konfigurasi', 'Memperbarui konfigurasi lembaga dan ambang poin.'),
      }));
      pushToast('Pengaturan sistem berhasil disimpan.');
    },
    [pushToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    fresh.isAuthenticated = true;
    setState(fresh);
    setActiveRoute('dashboard');
    pushToast('Data simulasi telah dikembalikan ke kondisi awal.', 'info');
  }, [pushToast]);

  // Derived computations
  const pendingRewardCount = useMemo(
    () => state.transactions.filter((t) => t.type === 'reward' && t.status === 'Menunggu').length,
    [state.transactions],
  );
  const pendingPunishmentCount = useMemo(
    () => state.transactions.filter((t) => t.type === 'punishment' && t.status === 'Menunggu').length,
    [state.transactions],
  );
  const pendingClarificationCount = useMemo(
    () => state.clarifications.filter((c) => c.status === 'Menunggu').length,
    [state.clarifications],
  );
  const unreadNotificationCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications],
  );

  const liveApprovedRewards = useMemo(
    () => state.transactions.filter((t) => t.type === 'reward' && t.status === 'Disetujui' && t.isLiveDelta),
    [state.transactions],
  );
  const liveApprovedPunishments = useMemo(
    () => state.transactions.filter((t) => t.type === 'punishment' && t.status === 'Disetujui' && t.isLiveDelta),
    [state.transactions],
  );
  const cancelledHistoricalPunishments = useMemo(
    () => state.transactions.filter((t) => t.type === 'punishment' && t.status === 'Dibatalkan' && !t.isLiveDelta),
    [state.transactions],
  );

  const totalApprovedRewardCount = state.baselineApprovedRewardCount + liveApprovedRewards.length;
  const totalApprovedRewardPoints =
    state.baselineApprovedRewardPoints + liveApprovedRewards.reduce((sum, t) => sum + t.points, 0);
  const totalApprovedPunishmentCount =
    state.baselineApprovedPunishmentCount + liveApprovedPunishments.length - cancelledHistoricalPunishments.length;
  const totalApprovedPunishmentPoints =
    state.baselineApprovedPunishmentPoints +
    liveApprovedPunishments.reduce((sum, t) => sum + t.points, 0) -
    cancelledHistoricalPunishments.reduce((sum, t) => sum + t.points, 0);

  const monthlyTrends = useMemo(() => {
    return state.monthlyBaseline.map((item, idx) => {
      if (idx === state.monthlyBaseline.length - 1) {
        return {
          ...item,
          reward: item.reward + liveApprovedRewards.length,
          punishment: Math.max(0, item.punishment + liveApprovedPunishments.length - cancelledHistoricalPunishments.length),
        };
      }
      return item;
    });
  }, [state.monthlyBaseline, liveApprovedRewards.length, liveApprovedPunishments.length, cancelledHistoricalPunishments.length]);

  const rewardCategories = useMemo(() => {
    const out = { ...state.rewardCategoryBaseline };
    for (const trx of liveApprovedRewards) {
      if (trx.category in out) {
        out[trx.category as RewardCategory] += 1;
      }
    }
    return out;
  }, [state.rewardCategoryBaseline, liveApprovedRewards]);

  const punishmentCategories = useMemo(() => {
    const out = { ...state.punishmentCategoryBaseline };
    for (const trx of liveApprovedPunishments) {
      if (trx.category in out) {
        out[trx.category as PunishmentCategory] += 1;
      }
    }
    for (const trx of cancelledHistoricalPunishments) {
      if (trx.category in out) {
        out[trx.category as PunishmentCategory] = Math.max(0, out[trx.category as PunishmentCategory] - 1);
      }
    }
    return out;
  }, [state.punishmentCategoryBaseline, liveApprovedPunishments, cancelledHistoricalPunishments]);

  const studentBalances = useMemo<StudentBalance[]>(() => {
    return state.students.map((student) => {
      const liveR = liveApprovedRewards.filter((t) => t.studentId === student.id);
      const liveP = liveApprovedPunishments.filter((t) => t.studentId === student.id);
      const rewardPoints = student.baseRewardPoints + liveR.reduce((s, t) => s + t.points, 0);
      const punishmentPoints = student.basePunishmentPoints + liveP.reduce((s, t) => s + t.points, 0);
      const netBalance = rewardPoints - punishmentPoints;

      let statusLabel: StudentBalance['statusLabel'] = 'Baik';
      if (netBalance <= state.settings.thresholdLeadership) {
        statusLabel = 'Evaluasi Pimpinan';
      } else if (netBalance <= state.settings.thresholdBK) {
        statusLabel = 'Pembinaan BK';
      } else if (netBalance <= state.settings.thresholdAttention) {
        statusLabel = 'Perlu Perhatian';
      } else if (netBalance >= state.settings.thresholdExemplar) {
        statusLabel = 'Teladan';
      }

      return {
        student,
        rewardPoints,
        punishmentPoints,
        netBalance,
        rewardCount: state.transactions.filter(
          (t) => t.studentId === student.id && t.type === 'reward' && t.status === 'Disetujui',
        ).length,
        punishmentCount: state.transactions.filter(
          (t) => t.studentId === student.id && t.type === 'punishment' && t.status === 'Disetujui',
        ).length,
        statusLabel,
      };
    });
  }, [state.students, state.transactions, liveApprovedRewards, liveApprovedPunishments, state.settings]);

  const getStudentById = useCallback(
    (id: string) => state.students.find((s) => s.id === id),
    [state.students],
  );

  const getStudentBalance = useCallback(
    (id: string) => studentBalances.find((b) => b.student.id === id),
    [studentBalances],
  );

  const value: SimrapContextValue = {
    state,
    activeRoute,
    setActiveRoute,
    toasts,
    dismissToast,
    pushToast,
    pendingRewardCount,
    pendingPunishmentCount,
    pendingClarificationCount,
    unreadNotificationCount,
    totalApprovedRewardCount,
    totalApprovedRewardPoints,
    totalApprovedPunishmentCount,
    totalApprovedPunishmentPoints,
    studentBalances,
    getStudentById,
    getStudentBalance,
    monthlyTrends,
    rewardCategories,
    punishmentCategories,
    login,
    logout,
    addStudent,
    updateStudent,
    deleteStudent,
    addUser,
    updateUser,
    toggleUserActive,
    addCatalogItem,
    updateCatalogItem,
    deleteCatalogItem,
    addTransaction,
    verifyTransaction,
    addGuidanceCase,
    updateGuidanceStatus,
    addGuidanceNote,
    resolveClarification,
    issueAward,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
    resetDemoData,
  };

  return <SimrapContext.Provider value={value}>{children}</SimrapContext.Provider>;
}

export function useSimrap() {
  const ctx = useContext(SimrapContext);
  if (!ctx) throw new Error('useSimrap must be used within SimrapProvider');
  return ctx;
}
