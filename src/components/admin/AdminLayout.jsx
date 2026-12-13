import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarCheck2,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { TraveleaseLogo } from '../Navbar';
import '../../pages/admin/AdminPages.css';

const ADMIN_NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/packages', label: 'Tour Packages', icon: Package },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck2 },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
];

const ROUTE_TITLES = {
  '/admin': { title: 'Admin Dashboard', subtitle: 'Overview of packages, customers & booking activity' },
  '/admin/packages': { title: 'Tour Package Management', subtitle: 'Create, update, and manage available tour packages' },
  '/admin/customers': { title: 'Customer Management', subtitle: 'Directory of registered travellers & booking histories' },
  '/admin/bookings': { title: 'Booking Management', subtitle: 'Review reservations and update booking statuses' },
  '/admin/payments': { title: 'Payment Management', subtitle: 'Monitor transactions, booking payments & generated invoices' },
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const meta = ROUTE_TITLES[location.pathname] || ROUTE_TITLES['/admin'];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      {sidebarOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Admin sidebar">
        <div className="admin-sidebar-top">
          <div className="admin-brand-row">
            <Link to="/" onClick={() => setSidebarOpen(false)}>
              <TraveleaseLogo />
            </Link>
            <button
              type="button"
              className="admin-sidebar-close"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={17} />
            </button>
          </div>

          <span className="admin-console-pill">
            <ShieldCheck size={13} /> Admin Portal
          </span>

          <nav className="admin-nav-list" aria-label="Admin sections">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `admin-nav-item ${isActive ? 'is-active' : ''}`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <div className="admin-profile-card">
            <div className="admin-profile-name">{currentUser?.fullName || 'Administrator'}</div>
            <div className="admin-profile-email">{currentUser?.email}</div>
          </div>

          <div className="admin-sidebar-actions">
            <Link to="/" className="admin-sidebar-btn" onClick={() => setSidebarOpen(false)}>
              <ExternalLink size={14} /> Live Site
            </Link>
            <button type="button" className="admin-sidebar-btn" onClick={handleLogout}>
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
            >
              <Menu size={20} />
            </button>
            <div>
              <div className="admin-topbar-title">{meta.title}</div>
              <div className="admin-topbar-sub">{meta.subtitle}</div>
            </div>
          </div>

          <div className="admin-topbar-right">
            <span className="nav-user-pill" title={currentUser?.email}>
              <span className="nav-user-dot" />
              Admin: {currentUser?.fullName?.split(' ')[0]}
            </span>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
