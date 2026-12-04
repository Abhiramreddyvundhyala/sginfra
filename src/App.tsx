import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Header } from './components/Header';
import { FloatingActions, Footer } from './components/Footer';
import { ToastProvider } from './components/overlays';
import { Home } from './pages/Home';
import { About, WhySGInfra } from './pages/About';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetail';
import { InvestorCorner } from './pages/InvestorCorner';
import { Contact } from './pages/Contact';
import { AdminLogin } from './admin/AdminLogin';
import { AdminDashboard } from './admin/AdminDashboard';
import { AdminProperties } from './admin/AdminProperties';
import { AdminEnquiries } from './admin/AdminEnquiries';
import { AdminSettings } from './admin/AdminSettings';
import { SESSION_EVENT, STAFF_GATE_EVENT, getSession, useAdminSession } from './admin/session';
import { useStore } from './store/useStore';
import { isPublicAlias, staffPath } from './admin/paths';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const DatabaseNotice = () => {
  const error = useStore((state) => state.error);
  const ready = useStore((state) => state.ready);
  if (!ready || !error) return null;
  return (
    <p className="border-b border-gold/40 bg-ink px-4 py-3 text-center text-[13px] leading-relaxed text-gold-bright">
      {error}
    </p>
  );
};

const PublicLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <DatabaseNotice />
    <main className="flex-1">{children}</main>
    <Footer />
    <FloatingActions />
  </div>
);

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { authed } = useAdminSession();
  if (!authed) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const PublicAlias = () => {
  const { pathname } = useLocation();
  if (!isPublicAlias(pathname)) return null;
  return <Navigate to="/" replace />;
};

const StaffGate = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onOpen = () => {
      if (getSession()) {
        navigate(staffPath());
        return;
      }
      setOpen(true);
    };
    window.addEventListener(STAFF_GATE_EVENT, onOpen);
    return () => window.removeEventListener(STAFF_GATE_EVENT, onOpen);
  }, [navigate]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[220]">
      <AdminLogin
        onClose={() => setOpen(false)}
        onSuccess={() => {
          setOpen(false);
          navigate(staffPath());
        }}
      />
    </div>
  );
};

export default function App() {
  useEffect(() => {
    void useStore.getState().load();
    const reload = () => {
      void useStore.getState().load();
    };
    window.addEventListener(SESSION_EVENT, reload);
    return () => window.removeEventListener(SESSION_EVENT, reload);
  }, []);

  return (
    <ToastProvider>
      <BrowserRouter>
        <ScrollToTop />
        <PublicAlias />
        <StaffGate />
        <Routes>
          <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
          <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
          <Route path="/why-sg-infra" element={<PublicLayout><WhySGInfra /></PublicLayout>} />
          <Route path="/projects" element={<PublicLayout><Projects /></PublicLayout>} />
          <Route path="/projects/:slug" element={<PublicLayout><ProjectDetail /></PublicLayout>} />
          <Route path="/investor-corner" element={<PublicLayout><InvestorCorner /></PublicLayout>} />
          <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
          <Route path={staffPath()} element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path={staffPath('properties')} element={<AdminRoute><AdminProperties /></AdminRoute>} />
          <Route path={staffPath('enquiries')} element={<AdminRoute><AdminEnquiries /></AdminRoute>} />
          <Route path={staffPath('settings')} element={<AdminRoute><AdminSettings /></AdminRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
