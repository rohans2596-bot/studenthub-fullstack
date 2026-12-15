import {
  GraduationCap,
  LayoutDashboard,
  Users,
  UserPlus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'All Students', icon: Users },
  { id: 'register', label: 'Register Student', icon: UserPlus },
];

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  healthStatus,
}) {
  const statusClass =
    healthStatus.status === 'online'
      ? 'online'
      : healthStatus.status === 'offline'
        ? 'offline'
        : 'checking';

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-icon">
              <GraduationCap size={20} />
            </div>
            <div>
              <div className="brand-title">StudentHub</div>
              <div className="brand-subtitle">Student Administration</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-label">Administration</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activePage === item.id ||
              (activePage === 'details' && item.id === 'students');

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  onClose();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="health-card">
            <div className="health-card-header">
              <span>System Status</span>
              <span className={`status-dot ${statusClass}`} />
            </div>
            <div className="health-meta">
              {healthStatus.status === 'online' && 'API & MySQL connected'}
              {healthStatus.status === 'offline' && (healthStatus.message || 'Backend or DB unavailable')}
              {healthStatus.status === 'checking' && 'Checking API connection...'}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
