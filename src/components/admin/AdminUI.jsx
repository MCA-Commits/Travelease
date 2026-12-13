import { useEffect } from 'react';
import { AlertCircle, CheckCheck, CheckCircle2, Clock, X, XCircle } from 'lucide-react';

export function StatusBadge({ status }) {
  const normalized = String(status || 'Pending').toLowerCase();
  if (normalized === 'confirmed') {
    return (
      <span className="admin-badge admin-badge--confirmed">
        <CheckCircle2 size={13} /> Confirmed
      </span>
    );
  }
  if (normalized === 'completed') {
    return (
      <span className="admin-badge admin-badge--completed">
        <CheckCheck size={13} /> Completed
      </span>
    );
  }
  if (normalized === 'cancelled') {
    return (
      <span className="admin-badge admin-badge--cancelled">
        <XCircle size={13} /> Cancelled
      </span>
    );
  }
  return (
    <span className="admin-badge admin-badge--pending">
      <Clock size={13} /> Pending
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const normalized = String(status || 'Unpaid').toLowerCase();
  if (normalized === 'success' || normalized === 'paid') {
    return (
      <span className="admin-badge admin-badge--confirmed">
        <CheckCircle2 size={13} /> {normalized === 'paid' ? 'Paid' : 'Success'}
      </span>
    );
  }
  if (normalized === 'pending') {
    return (
      <span className="admin-badge admin-badge--pending">
        <Clock size={13} /> Pending
      </span>
    );
  }
  if (normalized === 'failed') {
    return (
      <span className="admin-badge admin-badge--cancelled">
        <XCircle size={13} /> Failed
      </span>
    );
  }
  return (
    <span className="admin-badge admin-badge--neutral">
      <Clock size={13} /> Unpaid
    </span>
  );
}

export function AdminFeedback({ feedback, onDismiss }) {
  if (!feedback) return null;
  const isError = feedback.type === 'error';

  return (
    <div
      className={`admin-alert ${isError ? 'admin-alert--error' : 'admin-alert--success'}`}
      role="alert"
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {isError ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
        <span>{feedback.text}</span>
      </span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', display: 'inline-flex' }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function AdminLoadingState({ label = 'Loading TravelEase data...' }) {
  return (
    <div className="admin-state-card" role="status">
      <div className="admin-spinner" aria-hidden="true" />
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem' }}>{label}</p>
    </div>
  );
}

export function AdminEmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="admin-state-card">
      {Icon && (
        <div className="admin-kpi-icon" style={{ width: 48, height: 48 }}>
          <Icon size={22} />
        </div>
      )}
      <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>{title}</h3>
      {description && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 420 }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={() => !loading && onCancel()}
    >
      <div className="admin-modal admin-modal--sm" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-head">
          <h3 id="confirm-dialog-title" style={{ fontSize: '1.12rem', fontWeight: 700 }}>
            {title}
          </h3>
          <button
            type="button"
            className="admin-close-btn"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close confirmation dialog"
          >
            <X size={17} />
          </button>
        </div>

        <div className="admin-modal-body">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.6 }}>
            {message}
          </p>
        </div>

        <div className="admin-modal-foot">
          <button
            type="button"
            className="admin-btn-ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="admin-btn-primary"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
