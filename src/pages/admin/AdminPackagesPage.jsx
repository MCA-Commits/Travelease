import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  LayoutGrid,
  List,
  MapPin,
  Package,
  Plus,
  Search,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import {
  AdminEmptyState,
  AdminFeedback,
  AdminLoadingState,
  ConfirmDialog,
} from '../../components/admin/AdminUI';
import PackageFormModal from '../../components/admin/PackageFormModal';

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('cards');
  const [feedback, setFeedback] = useState(null);

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [detailTarget, setDetailTarget] = useState(null);

  useEffect(() => {
    let cancelled = false;
    adminService
      .getPackages()
      .then((res) => {
        if (!cancelled) setPackages(res.packages || []);
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({ type: 'error', text: err.message || 'Failed to load tour packages.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredPackages = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return packages;
    return packages.filter(
      (pkg) =>
        pkg.packageName.toLowerCase().includes(q) ||
        pkg.destination.toLowerCase().includes(q) ||
        pkg.location?.toLowerCase().includes(q)
    );
  }, [packages, searchTerm]);

  const handleOpenCreate = () => {
    setEditingPackage(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (pkg) => {
    setEditingPackage(pkg);
    setFormModalOpen(true);
  };

  const handleSavePackage = async (payload) => {
    setSaving(true);
    try {
      if (editingPackage) {
        const res = await adminService.updatePackage(editingPackage.id, payload);
        setPackages((prev) =>
          prev.map((item) => (item.id === editingPackage.id ? res.package : item))
        );
        setFeedback({ type: 'success', text: res.message || 'Package updated.' });
      } else {
        const res = await adminService.createPackage(payload);
        setPackages((prev) => [res.package, ...prev]);
        setFeedback({ type: 'success', text: res.message || 'Package created.' });
      }
      setFormModalOpen(false);
      setEditingPackage(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save package.' });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await adminService.deletePackage(deleteTarget.id);
      setPackages((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setFeedback({ type: 'success', text: res.message || 'Package deleted.' });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete package.' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <span className="admin-page-eyebrow">Module 3 · Catalog</span>
          <h1 className="admin-page-title">
            Tour Package <span className="text-crimson">Management</span>
          </h1>
          <p className="admin-page-subtitle">
            Add, edit, or remove tour packages, pricing, departure dates, inclusions, and seat capacity.
          </p>
        </div>

        <div className="admin-head-actions">
          <button type="button" className="admin-btn-primary" onClick={handleOpenCreate}>
            <Plus size={16} /> Add Tour Package
          </button>
        </div>
      </div>

      <AdminFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Search size={16} className="admin-search-icon" />
          <input
            type="search"
            className="admin-input"
            placeholder="Search by package name or destination..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search tour packages"
          />
        </div>

        <div className="admin-filter-pills">
          <button
            type="button"
            className={`admin-filter-pill ${viewMode === 'cards' ? 'is-active' : ''}`}
            onClick={() => setViewMode('cards')}
          >
            <LayoutGrid size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            Cards
          </button>
          <button
            type="button"
            className={`admin-filter-pill ${viewMode === 'table' ? 'is-active' : ''}`}
            onClick={() => setViewMode('table')}
          >
            <List size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            Table
          </button>
        </div>
      </div>

      {loading ? (
        <AdminLoadingState label="Loading tour packages..." />
      ) : filteredPackages.length === 0 ? (
        <AdminEmptyState
          icon={Package}
          title={searchTerm ? 'No packages matched your search' : 'No tour packages available'}
          description={
            searchTerm
              ? 'Try clearing your search query or add a new tour package.'
              : 'Create your first TravelEase tour package to get started.'
          }
          action={
            searchTerm ? (
              <button type="button" className="admin-btn-ghost" onClick={() => setSearchTerm('')}>
                Clear Search
              </button>
            ) : (
              <button type="button" className="admin-btn-primary" onClick={handleOpenCreate}>
                <Plus size={15} /> Add Package
              </button>
            )
          }
        />
      ) : viewMode === 'cards' ? (
        <div className="admin-pkg-grid">
          {filteredPackages.map((pkg) => (
            <article key={pkg.id} className="admin-pkg-card">
              <div className="admin-pkg-thumb-wrap">
                <img src={pkg.image} alt={pkg.packageName} className="admin-pkg-thumb" />
                <span className="admin-pkg-seats-pill">
                  <Users size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                  {pkg.availableSeats} seats left
                </span>
              </div>

              <div className="admin-pkg-body">
                <div className="admin-pkg-meta">
                  <span>
                    <MapPin size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                    {pkg.destination}
                  </span>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                    <Clock size={12} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                    {pkg.duration}
                  </span>
                </div>

                <h3 className="admin-pkg-title">{pkg.packageName}</h3>
                <p className="admin-pkg-desc">{pkg.description}</p>

                <div className="admin-pkg-stats">
                  <div>
                    <span className="admin-pkg-price">${pkg.pricePerPerson}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}> / person</span>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {pkg.availableDates?.length || 0} dates
                  </span>
                </div>

                <div className="admin-pkg-actions">
                  <button
                    type="button"
                    className="admin-btn-sm"
                    onClick={() => setDetailTarget(pkg)}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    className="admin-btn-sm"
                    onClick={() => handleOpenEdit(pkg)}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="admin-btn-sm is-danger"
                    style={{ marginLeft: 'auto' }}
                    onClick={() => setDeleteTarget(pkg)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Destination</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Seats</th>
                <th>Dates</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPackages.map((pkg) => (
                <tr key={pkg.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img
                        src={pkg.image}
                        alt={pkg.packageName}
                        style={{ width: 52, height: 38, borderRadius: 8, objectFit: 'cover' }}
                      />
                      <div>
                        <div className="admin-table-primary">{pkg.packageName}</div>
                        <div className="admin-table-sub">{pkg.location}</div>
                      </div>
                    </div>
                  </td>
                  <td className="admin-table-primary">{pkg.destination}</td>
                  <td>{pkg.duration}</td>
                  <td className="admin-table-primary" style={{ color: 'var(--primary-red)' }}>
                    ${pkg.pricePerPerson}
                  </td>
                  <td>{pkg.availableSeats}</td>
                  <td>{pkg.availableDates?.length || 0} dates</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={() => setDetailTarget(pkg)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="admin-btn-sm"
                        onClick={() => handleOpenEdit(pkg)}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        className="admin-btn-sm is-danger"
                        onClick={() => setDeleteTarget(pkg)}
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detailTarget && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetailTarget(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{detailTarget.packageName}</h2>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {detailTarget.destination} · {detailTarget.location}
                </p>
              </div>
              <button
                type="button"
                className="admin-close-btn"
                onClick={() => setDetailTarget(null)}
                aria-label="Close package details"
              >
                ×
              </button>
            </div>

            <div className="admin-modal-body">
              <img
                src={detailTarget.image}
                alt={detailTarget.packageName}
                style={{
                  width: '100%',
                  height: 220,
                  objectFit: 'cover',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1.15rem',
                }}
              />
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.15rem', fontSize: '0.94rem' }}>
                {detailTarget.description}
              </p>

              <div className="admin-detail-grid">
                <div className="admin-detail-box">
                  <span className="admin-detail-label">Price Per Person</span>
                  <span className="admin-detail-value" style={{ color: 'var(--primary-red)' }}>
                    ${detailTarget.pricePerPerson}
                  </span>
                </div>
                <div className="admin-detail-box">
                  <span className="admin-detail-label">Duration &amp; Seats</span>
                  <span className="admin-detail-value">
                    {detailTarget.duration} · {detailTarget.availableSeats} seats available
                  </span>
                </div>
              </div>

              {detailTarget.availableDates?.length > 0 && (
                <div style={{ marginBottom: '1.15rem' }}>
                  <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                    Available Departure Dates
                  </h3>
                  <div className="admin-chip-list">
                    {detailTarget.availableDates.map((d) => (
                      <span key={d} className="admin-chip">
                        <Calendar size={12} color="#E50914" /> {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="admin-detail-grid">
                <div className="admin-detail-box">
                  <span className="admin-detail-label" style={{ color: '#86efac' }}>
                    Inclusions
                  </span>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0.4rem 0 0', display: 'grid', gap: 6 }}>
                    {(detailTarget.inclusions || []).map((item) => (
                      <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.86rem' }}>
                        <CheckCircle2 size={14} color="#4ade80" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="admin-detail-box">
                  <span className="admin-detail-label" style={{ color: '#fca5a5' }}>
                    Exclusions
                  </span>
                  <ul style={{ listStyle: 'none', padding: 0, margin: '0.4rem 0 0', display: 'grid', gap: 6 }}>
                    {(detailTarget.exclusions || []).map((item) => (
                      <li key={item} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: '0.86rem' }}>
                        <XCircle size={14} color="#f87171" /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="admin-modal-foot">
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => setDetailTarget(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="admin-btn-primary"
                onClick={() => {
                  const target = detailTarget;
                  setDetailTarget(null);
                  handleOpenEdit(target);
                }}
              >
                <Edit3 size={15} /> Edit Package
              </button>
            </div>
          </div>
        </div>
      )}

      {formModalOpen && (
        <PackageFormModal
          open={formModalOpen}
          initialPackage={editingPackage}
          saving={saving}
          onSave={handleSavePackage}
          onClose={() => {
            if (!saving) {
              setFormModalOpen(false);
              setEditingPackage(null);
            }
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Tour Package"
        message={`Are you sure you want to delete "${deleteTarget?.packageName}"? Existing historical bookings will remain preserved, but customers will no longer see this package for new bookings.`}
        confirmLabel="Delete Package"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
