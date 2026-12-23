import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { LoginView } from './components/LoginView';
import { StudentDetailDrawer } from './components/modals/StudentDetailDrawer';
import { TransactionModal } from './components/modals/TransactionModal';
import { ToastContainer } from './components/ui/ToastContainer';
import { AccumulationView } from './components/views/AccumulationView';
import { AuditLogView } from './components/views/AuditLogView';
import { AwardsView } from './components/views/AwardsView';
import { ClarificationsView } from './components/views/ClarificationsView';
import { DashboardView } from './components/views/DashboardView';
import { GuidanceView } from './components/views/GuidanceView';
import { MasterCatalogView } from './components/views/MasterCatalogView';
import { ReportsView } from './components/views/ReportsView';
import { SettingsView } from './components/views/SettingsView';
import { StudentsView } from './components/views/StudentsView';
import { TransactionsView } from './components/views/TransactionsView';
import { UsersView } from './components/views/UsersView';
import { SimrapProvider, useSimrap } from './context/SimrapContext';

function SimrapAppContent() {
  const { state, activeRoute } = useSimrap();
  const [trxModal, setTrxModal] = useState<{
    open: boolean;
    type: 'reward' | 'punishment';
    studentId?: string;
  }>({ open: false, type: 'reward' });
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const openTransaction = (type: 'reward' | 'punishment', studentId?: string) => {
    setTrxModal({ open: true, type, studentId });
  };

  if (!state.isAuthenticated) {
    return (
      <>
        <LoginView />
        <ToastContainer />
      </>
    );
  }

  const renderActiveView = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardView onSelectStudent={setSelectedStudentId} />;
      case 'siswa':
        return <StudentsView onSelectStudent={setSelectedStudentId} />;
      case 'pengguna':
        return <UsersView />;
      case 'master-reward':
        return <MasterCatalogView key="master-reward" type="reward" />;
      case 'master-punishment':
        return <MasterCatalogView key="master-punishment" type="punishment" />;
      case 'transaksi-reward':
        return (
          <TransactionsView
            key="transaksi-reward"
            type="reward"
            onOpenNew={(type) => openTransaction(type)}
            onSelectStudent={setSelectedStudentId}
          />
        );
      case 'transaksi-punishment':
        return (
          <TransactionsView
            key="transaksi-punishment"
            type="punishment"
            onOpenNew={(type) => openTransaction(type)}
            onSelectStudent={setSelectedStudentId}
          />
        );
      case 'akumulasi-poin':
        return <AccumulationView onSelectStudent={setSelectedStudentId} />;
      case 'pembinaan':
        return <GuidanceView />;
      case 'klarifikasi':
        return <ClarificationsView />;
      case 'penghargaan':
        return <AwardsView />;
      case 'laporan':
        return <ReportsView />;
      case 'pengaturan':
        return <SettingsView />;
      case 'audit-log':
        return <AuditLogView />;
      default:
        return <DashboardView onSelectStudent={setSelectedStudentId} />;
    }
  };

  return (
    <>
      <AppShell onOpenTransaction={(type) => openTransaction(type)}>
        {renderActiveView()}
      </AppShell>

      <TransactionModal
        open={trxModal.open}
        type={trxModal.type}
        defaultStudentId={trxModal.studentId}
        onClose={() => setTrxModal((prev) => ({ ...prev, open: false }))}
      />

      <StudentDetailDrawer
        studentId={selectedStudentId}
        onClose={() => setSelectedStudentId(null)}
        onQuickTransaction={(type, studentId) => openTransaction(type, studentId)}
      />

      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <SimrapProvider>
      <SimrapAppContent />
    </SimrapProvider>
  );
}
