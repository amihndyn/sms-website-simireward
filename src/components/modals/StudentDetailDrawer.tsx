import { AlertTriangle, Award, Phone, PlusCircle, User, X } from 'lucide-react';
import { useSimrap } from '../../context/SimrapContext';
import { formatDateID, formatSignedPoints } from '../../utils/format';

interface StudentDetailDrawerProps {
  studentId: string | null;
  onClose: () => void;
  onQuickTransaction: (type: 'reward' | 'punishment', studentId: string) => void;
}

export function StudentDetailDrawer({ studentId, onClose, onQuickTransaction }: StudentDetailDrawerProps) {
  const { state, getStudentBalance } = useSimrap();
  if (!studentId) return null;

  const balance = getStudentBalance(studentId);
  if (!balance) return null;
  const { student } = balance;

  const history = state.transactions.filter((t) => t.studentId === student.id);
  const cases = state.guidanceCases.filter((g) => g.studentId === student.id);
  const awards = state.awards.filter((a) => a.studentId === student.id);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-dark-charcoal/40 no-print"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-md bg-light-surface-card h-full shadow-2xl border-l border-light-outline-variant flex flex-col">
        <header className="px-gutter-lg py-gutter-md bg-light-primary text-light-on-primary flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-muted-gold text-on-muted-gold flex items-center justify-center font-headline text-title-md shrink-0">
              {student.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </div>
            <div>
              <h2 className="font-headline text-title-lg leading-tight">{student.name}</h2>
              <p className="text-body-sm text-light-on-primary/80">
                NIS {student.nis} · {student.className} · {student.dormName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil siswa"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-light-on-primary/15 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Points summary */}
          <div className="grid grid-cols-3 gap-gutter-sm">
            <div className="rounded-md border border-light-outline-variant p-3 text-center">
              <p className="text-body-sm text-light-on-surface-variant">Reward</p>
              <p className="font-headline text-title-lg text-light-success tabular-nums mt-0.5">
                +{balance.rewardPoints}
              </p>
            </div>
            <div className="rounded-md border border-light-outline-variant p-3 text-center">
              <p className="text-body-sm text-light-on-surface-variant">Punishment</p>
              <p className="font-headline text-title-lg text-light-error tabular-nums mt-0.5">
                -{balance.punishmentPoints}
              </p>
            </div>
            <div className="rounded-md bg-light-surface-cream border border-muted-gold/30 p-3 text-center">
              <p className="text-body-sm text-light-on-surface-cream">Saldo</p>
              <p
                className={`font-headline text-title-lg tabular-nums mt-0.5 ${
                  balance.netBalance >= 0 ? 'text-light-primary' : 'text-light-error'
                }`}
              >
                {formatSignedPoints(balance.netBalance)}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex gap-gutter-sm">
            <button
              type="button"
              onClick={() => onQuickTransaction('reward', student.id)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90"
            >
              <PlusCircle className="w-4 h-4" />
              Catat Reward
            </button>
            <button
              type="button"
              onClick={() => onQuickTransaction('punishment', student.id)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md border border-light-outline-variant text-light-primary text-label-md hover:bg-light-primary-container"
            >
              <AlertTriangle className="w-4 h-4" />
              Pelanggaran
            </button>
          </div>

          {/* Guardian Info */}
          <section className="rounded-md border border-light-outline-variant p-gutter-md flex flex-col gap-2">
            <h3 className="font-title text-title-md text-light-on-surface">Kontak Wali &amp; Status</h3>
            <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant">
              <User className="w-4 h-4 shrink-0" />
              <span>{student.guardianName}</span>
            </div>
            <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant">
              <Phone className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">{student.guardianPhone}</span>
            </div>
            <div className="pt-1 flex items-center justify-between text-body-sm">
              <span className="text-light-on-surface-variant">Klasifikasi Pembinaan:</span>
              <span className="font-medium text-light-primary">{balance.statusLabel}</span>
            </div>
          </section>

          {/* Awards */}
          {awards.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-light-on-surface flex items-center gap-2">
                <Award className="w-4 h-4 text-muted-gold" />
                Penghargaan Diterbitkan
              </h3>
              <div className="flex flex-col gap-2">
                {awards.map((a) => (
                  <div key={a.id} className="rounded-md bg-light-surface-cream border border-muted-gold/30 p-3">
                    <p className="text-label-md text-light-on-surface-cream">{a.title}</p>
                    <p className="text-body-sm text-light-on-surface-variant">
                      {a.certificateNumber} · {formatDateID(a.issuedDate)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recent Transactions */}
          <section className="flex flex-col gap-2">
            <h3 className="font-title text-title-md text-light-on-surface">
              Riwayat Transaksi Terbaru ({history.length})
            </h3>
            {history.length === 0 ? (
              <p className="text-body-sm text-light-on-surface-variant py-4 text-center border border-dashed border-light-outline-variant rounded-md">
                Belum ada catatan transaksi terbaru untuk siswa ini.
              </p>
            ) : (
              <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-md">
                {history.map((trx) => (
                  <div key={trx.id} className="p-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-body-sm font-medium text-light-on-surface">{trx.title}</p>
                      <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                        {formatDateID(trx.date)} · {trx.status}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-label-sm tabular-nums px-2 py-0.5 rounded-full ${
                        trx.type === 'reward'
                          ? 'bg-light-success-container text-light-on-success-container'
                          : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {trx.type === 'reward' ? '+' : '-'}
                      {trx.points}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Guidance Cases */}
          {cases.length > 0 && (
            <section className="flex flex-col gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">Catatan Pendampingan</h3>
              {cases.map((gc) => (
                <div key={gc.id} className="rounded-md border border-light-outline-variant p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-label-md text-light-on-surface">{gc.level}</span>
                    <span className="text-body-sm text-light-on-surface-variant">{gc.status}</span>
                  </div>
                  <p className="text-body-sm text-light-on-surface-variant mt-1">{gc.reason}</p>
                </div>
              ))}
            </section>
          )}
        </div>
      </aside>
    </div>
  );
}
