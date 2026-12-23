export type RouteId =
  | 'dashboard'
  | 'siswa'
  | 'pengguna'
  | 'master-reward'
  | 'master-punishment'
  | 'transaksi-reward'
  | 'transaksi-punishment'
  | 'akumulasi-poin'
  | 'pembinaan'
  | 'klarifikasi'
  | 'penghargaan'
  | 'laporan'
  | 'pengaturan'
  | 'audit-log';

export type UserRole =
  | 'Super Admin'
  | 'Kepala Sekolah'
  | 'Tim BK'
  | 'Wali Kelas'
  | 'Musyrif'
  | 'Wali Santri';

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  unit: string;
  initials: string;
  active: boolean;
  lastLogin: string;
}

export interface Student {
  id: string;
  nis: string;
  name: string;
  className: string;
  dormName: string;
  guardianName: string;
  guardianPhone: string;
  baseRewardPoints: number;
  basePunishmentPoints: number;
  gender: 'L' | 'P';
  status: 'Aktif' | 'Cuti' | 'Alumni';
}

export type RewardCategory =
  | 'Ibadah Berjamaah'
  | 'Tahfidz & Target Hafalan'
  | 'Kedisiplinan & Tepat Waktu'
  | 'Akademik & Prestasi Lomba';

export type PunishmentCategory =
  | 'Ringan — Keterlambatan'
  | 'Ringan — Kerapian & Atribut'
  | 'Sedang — Tugas Piket & Kegiatan'
  | 'Berat — Evaluasi Pimpinan';

export type SeverityLevel = 'Ringan' | 'Sedang' | 'Berat' | 'Utama' | 'Istimewa';

export interface CatalogItem {
  id: string;
  code: string;
  type: 'reward' | 'punishment';
  title: string;
  category: RewardCategory | PunishmentCategory;
  points: number;
  level: SeverityLevel;
  description: string;
  active: boolean;
}

export type TransactionStatus = 'Menunggu' | 'Disetujui' | 'Ditolak' | 'Dibatalkan';

export interface PointTransaction {
  id: string;
  type: 'reward' | 'punishment';
  studentId: string;
  catalogItemId: string;
  title: string;
  category: RewardCategory | PunishmentCategory;
  points: number;
  date: string;
  reportedBy: string;
  status: TransactionStatus;
  notes: string;
  evidenceNote?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  isLiveDelta?: boolean;
}

export type GuidanceStatus = 'Baru' | 'Berjalan' | 'Selesai';
export type GuidanceLevel = 'Perlu Perhatian' | 'Pembinaan BK' | 'Evaluasi Pimpinan';

export interface GuidanceNote {
  id: string;
  date: string;
  author: string;
  summary: string;
  confidential: boolean;
}

export interface GuidanceCase {
  id: string;
  studentId: string;
  level: GuidanceLevel;
  status: GuidanceStatus;
  assignedTo: string;
  scheduledDate: string;
  reason: string;
  notes: GuidanceNote[];
}

export type ClarificationStatus = 'Menunggu' | 'Diterima' | 'Ditolak';

export interface ClarificationRequest {
  id: string;
  transactionId: string;
  studentId: string;
  submittedBy: string;
  submittedAt: string;
  reason: string;
  statement: string;
  status: ClarificationStatus;
  response?: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface AwardRecord {
  id: string;
  studentId: string;
  title: string;
  category: string;
  period: string;
  issuedDate: string;
  pointsSnapshot: number;
  certificateNumber: string;
  issuedBy: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetRoute: RouteId;
  tone: 'info' | 'warning' | 'success';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  module: string;
  action: string;
  detail: string;
}

export interface SystemSettings {
  institutionName: string;
  academicYear: string;
  semester: 'Semester Ganjil' | 'Semester Genap';
  periodLabel: string;
  activeClassCount: number;
  activeDormCount: number;
  totalBaselineStudents: number;
  thresholdAttention: number;
  thresholdBK: number;
  thresholdLeadership: number;
  thresholdExemplar: number;
  requireVerificationReward: boolean;
  requireVerificationPunishment: boolean;
  enableGuardianPortal: boolean;
}

export interface MonthlyTrendPoint {
  month: string;
  reward: number;
  punishment: number;
}

export interface SimrapState {
  isAuthenticated: boolean;
  currentUser: AppUser;
  students: Student[];
  users: AppUser[];
  catalog: CatalogItem[];
  transactions: PointTransaction[];
  guidanceCases: GuidanceCase[];
  clarifications: ClarificationRequest[];
  awards: AwardRecord[];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  settings: SystemSettings;
  monthlyBaseline: MonthlyTrendPoint[];
  rewardCategoryBaseline: Record<RewardCategory, number>;
  punishmentCategoryBaseline: Record<PunishmentCategory, number>;
  baselineApprovedRewardCount: number;
  baselineApprovedRewardPoints: number;
  baselineApprovedPunishmentCount: number;
  baselineApprovedPunishmentPoints: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info' | 'warning';
}
