import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CalendarCheck2,
  Compass,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import '../../pages/admin/AdminPages.css';
import '../../pages/customer/CustomerPages.css';

const CUSTOMER_NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/my-bookings', label: 'My Bookings', icon: CalendarCheck2 },
  { to: '/payment', label: 'Payments', icon: CreditCard },
  { to: '/invoices', label: 'Invoices', icon: FileText },
  { to: '/profile', label: 'Profile', icon: UserCircle2 },
];

function getInitials(name) {
  const parts = String(name || 'T').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CustomerLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="customer-portal-wrap">
      <div className="container">
        <div className="customer-mobile-bar no-print">
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-expanded={mobileNavOpen}
            aria-controls="customer-sidebar-nav"
          >
            {mobileNavOpen ? <X size={16} /> : <Menu size={16} />}
            <span>Customer Menu</span>
          </button>

          <Link to="/book" className="admin-btn-primary">
            <Compass size={15} /> Book a Tour
          </Link>
        </div>

        <div className="customer-shell">
          <aside
            id="customer-sidebar-nav"
            className={`customer-sidebar no-print ${mobileNavOpen ? 'is-open' : ''}`}
            aria-label="Customer dashboard navigation"
          >
            <div className="customer-sidebar-user">
              {currentUser?.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.fullName}
                  className="customer-avatar-img"
                />
              ) : (
                <div className="customer-avatar-fallback" aria-hidden="true">
                  {getInitials(currentUser?.fullName)}
                </div>
              )}
              <div className="customer-sidebar-meta">
                <span className="admin-console-pill" style={{ marginBottom: 4 }}>
                  Traveler Portal
                </span>
                <div className="admin-profile-name">{currentUser?.fullName}</div>
                <div className="admin-profile-email">{currentUser?.email}</div>
              </div>
            </div>

            <nav className="admin-nav-list" aria-label="Customer sections">
              {CUSTOMER_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileNavOpen(false)}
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

            <div className="customer-sidebar-footer">
              <Link
                to="/book"
                className="admin-btn-primary"
                style={{ width: '100%' }}
                onClick={() => setMobileNavOpen(false)}
              >
                <Compass size={15} /> Book New Tour
              </Link>
              <button
                type="button"
                className="admin-sidebar-btn"
                style={{ width: '100%' }}
                onClick={handleLogout}
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </aside>

          <section className="customer-main">
            <Outlet />
          </section>
        </div>
      </div>
    </div>
  );
}
