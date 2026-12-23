import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  Info,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useSimrap } from '../context/SimrapContext';
import { Modal } from './ui/Modal';

export function LoginView() {
  const { login, state } = useSimrap();
  const [email, setEmail] = useState('admin@simrap.sch.id');
  const [password, setPassword] = useState('simrap2026');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password, remember);
    if (!res.ok) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }
    setFeedback({ type: 'success', message: res.message });
  };

  const handleFillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('simrap2026');
    setFeedback(null);
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface text-light-on-surface font-body">
      {/* Left Institutional Panel */}
      <aside className="lg:col-span-5 bg-light-primary text-light-on-primary p-gutter-xl flex flex-col justify-between gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Header */}
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-lg bg-muted-gold text-on-muted-gold flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7" aria-hidden="true" />
            </div>
            <div>
              <p className="font-headline text-headline-md text-light-on-primary tracking-tight leading-tight">
                SIMRAP
              </p>
              <p className="font-body text-body-sm text-light-on-primary/80">
                Sistem Informasi Reward &amp; Punishment
              </p>
            </div>
          </div>

          {/* Value Proposition */}
          <div className="flex flex-col gap-gutter-md pt-gutter-lg">
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-primary text-balance">
              Pembinaan Karakter Terukur &amp; Transparan
            </h1>
            <p className="font-body text-body-lg text-light-on-primary/85 max-w-prose">
              Platform manajemen kedisiplinan sekolah dan pesantren yang mengedepankan apresiasi prestasi,
              objektivitas laporan, serta pendampingan positif siswa dan santri.
            </p>
          </div>

          {/* Key Pillars */}
          <div className="flex flex-col gap-gutter-md pt-gutter-md">
            <div className="flex items-start gap-gutter-md">
              <Trophy className="w-[22px] h-[22px] text-muted-gold mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-light-on-primary">Apresiasi Perilaku Positif</p>
                <p className="font-body text-body-sm text-light-on-primary/75">
                  Mencatat prestasi akademik, ibadah, tahfidz, dan akhlak secara terstruktur.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <ClipboardCheck className="w-[22px] h-[22px] text-muted-gold mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-light-on-primary">Verifikasi &amp; Hak Klarifikasi</p>
                <p className="font-body text-body-sm text-light-on-primary/75">
                  Setiap catatan pelanggaran melalui verifikasi berjenjang dan ruang klarifikasi siswa.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-gutter-md">
              <Users className="w-[22px] h-[22px] text-muted-gold mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-title text-title-md text-light-on-primary">Kolaborasi Lembaga &amp; Wali</p>
                <p className="font-body text-body-sm text-light-on-primary/75 text-balance">
                  Orang tua/wali dapat memantau perkembangan poin dan catatan pembinaan anak.
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="pt-gutter-lg border-t border-light-on-primary/15">
          <p className="font-body text-body-sm text-light-on-primary/70">
            Tahun Pelajaran {state.settings.academicYear.replace(/^TP\s+/, '')} · Akses Khusus Internal Lembaga
          </p>
        </footer>
      </aside>

      {/* Right Login Form Panel */}
      <main className="lg:col-span-7 flex items-center justify-center p-gutter-lg sm:p-gutter-xl">
        <div className="w-full max-w-md flex flex-col gap-gutter-lg">
          {/* Auth Card */}
          <section className="bg-light-surface-card text-light-on-surface-card rounded-lg border border-light-outline-variant p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
            <header className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-lg text-light-primary">Masuk ke SIMRAP</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Masukkan email dan kata sandi yang terdaftar pada sistem lembaga.
              </p>
            </header>

            {/* Notice Banner (Soft Cream) */}
            <div className="bg-light-surface-cream text-light-on-surface-cream rounded-md border border-muted-gold/30 p-gutter-md flex items-start gap-gutter-sm">
              <Info className="w-5 h-5 text-light-secondary shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm text-light-on-surface-cream">
                Seluruh akun dikelola oleh Administrator. Masuk menggunakan Google tidak diaktifkan demi keamanan
                data santri.
              </p>
            </div>

            {/* Feedback Alert */}
            {feedback && (
              <div
                role="alert"
                className={`rounded-md p-gutter-md flex items-start gap-gutter-sm ${
                  feedback.type === 'error'
                    ? 'bg-light-error-container text-light-on-error-container'
                    : 'bg-light-success-container text-light-on-success-container'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <p className="font-body text-body-sm">{feedback.message}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              {/* Email Input */}
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-on-surface">Email Lembaga</span>
                <div className="relative flex items-center">
                  <Mail
                    className="w-5 h-5 absolute left-3 text-light-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="email-input"
                    type="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@lembaga.sch.id"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-10 pr-gutter-md py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </label>

              {/* Password Input */}
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <label htmlFor="password-input" className="font-label text-label-md text-light-on-surface">
                    Kata Sandi
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetSent(false);
                      setResetModalOpen(true);
                    }}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Lupa kata sandi?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock
                    className="w-5 h-5 absolute left-3 text-light-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="password-input"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-card pl-10 pr-11 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    className="absolute right-2 inline-flex items-center justify-center w-8 h-8 rounded-full text-light-on-surface-variant hover:bg-light-surface-variant/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Remember Session */}
              <label className="inline-flex items-center gap-gutter-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-light-outline-variant text-light-primary accent-light-primary focus:ring-light-primary"
                />
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Pertahankan sesi pada perangkat ini
                </span>
              </label>

              {/* Primary Submit Button */}
              <button
                type="submit"
                className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-navy-blue/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-150"
              >
                <LogIn className="w-5 h-5" aria-hidden="true" />
                <span>Masuk ke Sistem</span>
              </button>
            </form>

            {/* Compact Demo Accounts Switcher */}
            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-2">
              <p className="text-body-sm text-light-on-surface-variant">
                Akun simulasi siap pakai:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleFillDemo('admin@simrap.sch.id')}
                  className="text-label-sm px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors whitespace-nowrap"
                >
                  Super Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleFillDemo('bk@simrap.sch.id')}
                  className="text-label-sm px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors whitespace-nowrap"
                >
                  Tim BK
                </button>
                <button
                  type="button"
                  onClick={() => handleFillDemo('walikelas.xi1@simrap.sch.id')}
                  className="text-label-sm px-3 py-1.5 rounded-md border border-light-outline-variant bg-light-surface hover:bg-light-primary-container hover:text-light-on-primary-container transition-colors whitespace-nowrap"
                >
                  Wali Kelas
                </button>
              </div>
            </div>
          </section>

          {/* Help Footer */}
          <p className="font-body text-body-sm text-light-on-surface-variant text-center">
            Belum memiliki akun atau terkendala akses? Hubungi Tata Usaha / Super Admin lembaga.
          </p>
        </div>
      </main>

      {/* Reset Password Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Bantuan Reset Kata Sandi"
        subtitle="Permintaan diteruskan ke Tata Usaha / Super Admin lembaga."
        maxWidthClass="max-w-md"
      >
        {resetSent ? (
          <div className="flex flex-col gap-gutter-md">
            <div className="rounded-md bg-light-success-container text-light-on-success-container p-gutter-md flex items-start gap-gutter-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-body-sm">
                Permintaan reset kata sandi untuk <strong>{resetEmail}</strong> telah dicatat (mode simulasi).
                Administrator akan menghubungi Anda melalui kanal resmi lembaga.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setResetModalOpen(false)}
              className="w-full py-2.5 px-4 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90"
            >
              Kembali ke Halaman Masuk
            </button>
          </div>
        ) : (
          <form onSubmit={handleResetSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="text-label-md text-light-on-surface">Email Lembaga Terdaftar</span>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="nama@lembaga.sch.id"
                className="w-full rounded-md border border-light-outline-variant px-3 py-2 text-body-md focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
            </label>
            <div className="flex items-center justify-end gap-gutter-sm pt-2">
              <button
                type="button"
                onClick={() => setResetModalOpen(false)}
                className="px-4 py-2 rounded-md border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:bg-navy-blue/90"
              >
                Kirim Permintaan
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
