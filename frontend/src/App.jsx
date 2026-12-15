import { useCallback, useEffect, useState } from 'react';
import { Menu, RefreshCw, UserPlus } from 'lucide-react';
import {
  checkHealth,
  createStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from './services/api';
import Sidebar from './components/Sidebar';
import ToastContainer from './components/ToastContainer';
import ErrorBanner from './components/ErrorBanner';
import EditStudentModal from './components/EditStudentModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import RegisterStudentPage from './pages/RegisterStudentPage';
import StudentDetailsPage from './pages/StudentDetailsPage';

const PAGE_HEADERS = {
  dashboard: {
    title: 'Dashboard',
    subtitle: 'Overview of student records, courses, and recent registrations',
  },
  students: {
    title: 'All Students',
    subtitle: 'Search, filter, inspect, and manage student records',
  },
  register: {
    title: 'Register Student',
    subtitle: 'Create a new student record in MySQL',
  },
  details: {
    title: 'Student Profile',
    subtitle: 'Detailed academic and personal information',
  },
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const [students, setStudents] = useState([]);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);
  const [apiError, setApiError] = useState('');
  const [healthStatus, setHealthStatus] = useState({
    status: 'checking',
    message: '',
  });
  const [refreshToken, setRefreshToken] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const loadSystemData = useCallback(async () => {
    setIsLoadingDashboard(true);
    setApiError('');

    try {
      await checkHealth();
      setHealthStatus({ status: 'online', message: 'API & MySQL connected' });
    } catch (err) {
      setHealthStatus({
        status: 'offline',
        message: err.message || 'API or MySQL unavailable',
      });
    }

    try {
      const response = await getStudents({ sort: 'newest' });
      setStudents(response.data || []);
    } catch (err) {
      setApiError(err.message || 'Failed to connect to the backend API.');
      setStudents([]);
    } finally {
      setIsLoadingDashboard(false);
    }
  }, []);

  useEffect(() => {
    loadSystemData();
  }, [loadSystemData, refreshToken]);

  function triggerRefresh() {
    setRefreshToken((prev) => prev + 1);
  }

  function handleNavigate(page) {
    setActivePage(page);
    if (page !== 'details') {
      setSelectedStudentId(null);
    }
  }

  function handleViewStudent(id) {
    setSelectedStudentId(id);
    setActivePage('details');
  }

  async function handleCreateStudent(payload) {
    setIsSubmitting(true);
    try {
      const response = await createStudent(payload);
      addToast('success', response.message || 'Student registered successfully.');
      triggerRefresh();
      setActivePage('students');
    } catch (err) {
      addToast('error', err.message || 'Failed to register student.');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdateStudent(id, payload) {
    setIsSubmitting(true);
    try {
      const response = await updateStudent(id, payload);
      addToast('success', response.message || 'Student updated successfully.');
      setEditingStudent(null);
      triggerRefresh();
    } catch (err) {
      addToast('error', err.message || 'Failed to update student.');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmDelete(student) {
    setIsDeleting(true);
    try {
      const response = await deleteStudent(student.id);
      addToast('success', response.message || 'Student deleted successfully.');
      setDeletingStudent(null);
      if (activePage === 'details' && selectedStudentId === student.id) {
        setSelectedStudentId(null);
        setActivePage('students');
      }
      triggerRefresh();
    } catch (err) {
      addToast('error', err.message || 'Failed to delete student.');
    } finally {
      setIsDeleting(false);
    }
  }

  const headerInfo = PAGE_HEADERS[activePage] || PAGE_HEADERS.dashboard;

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isOpen={isMobileNavOpen}
        onClose={() => setIsMobileNavOpen(false)}
        healthStatus={healthStatus}
      />

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setIsMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-title-group">
              <h1 className="topbar-title">{headerInfo.title}</h1>
              <p className="topbar-subtitle">{headerInfo.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={triggerRefresh}
              title="Refresh data from backend"
            >
              <RefreshCw size={14} />
              <span className="btn-label-hide-xs">Refresh</span>
            </button>
            {activePage !== 'register' && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => handleNavigate('register')}
              >
                <UserPlus size={14} />
                <span className="btn-label-hide-xs">Register Student</span>
              </button>
            )}
          </div>
        </header>

        <main className="main-content">
          {apiError && activePage === 'dashboard' && (
            <ErrorBanner message={apiError} onRetry={loadSystemData} />
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              students={students}
              isLoading={isLoadingDashboard}
              onNavigate={handleNavigate}
              onSelectStudent={handleViewStudent}
            />
          )}

          {activePage === 'students' && (
            <StudentsPage
              refreshToken={refreshToken}
              onNavigate={handleNavigate}
              onViewStudent={handleViewStudent}
              onEditStudent={(student) => setEditingStudent(student)}
              onDeleteStudent={(student) => setDeletingStudent(student)}
              onRetryConnection={loadSystemData}
            />
          )}

          {activePage === 'register' && (
            <RegisterStudentPage
              onSubmit={handleCreateStudent}
              onCancel={() => handleNavigate('students')}
              isSubmitting={isSubmitting}
            />
          )}

          {activePage === 'details' && (
            <StudentDetailsPage
              studentId={selectedStudentId}
              refreshToken={refreshToken}
              onBack={() => handleNavigate('students')}
              onEdit={(student) => setEditingStudent(student)}
              onDelete={(student) => setDeletingStudent(student)}
            />
          )}
        </main>
      </div>

      <EditStudentModal
        student={editingStudent}
        isOpen={Boolean(editingStudent)}
        isSubmitting={isSubmitting}
        onClose={() => !isSubmitting && setEditingStudent(null)}
        onSave={handleUpdateStudent}
      />

      <DeleteConfirmModal
        student={deletingStudent}
        isOpen={Boolean(deletingStudent)}
        isDeleting={isDeleting}
        onCancel={() => !isDeleting && setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
