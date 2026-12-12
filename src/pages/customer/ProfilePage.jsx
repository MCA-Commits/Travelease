import { useEffect, useState } from 'react';
import { Calendar, ImagePlus, Mail, Phone, Save, ShieldCheck, Trash2, User } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { customerService } from '../../services/customerService';
import { AdminFeedback, AdminLoadingState } from '../../components/admin/AdminUI';

function getInitials(name) {
  const parts = String(name || 'T').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'T';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function resizeImageFileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 240;
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Unable to read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const { currentUser, updateUserSession } = useAuth();

  const [form, setForm] = useState({
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
    phone: currentUser?.phone || '',
    avatarUrl: currentUser?.avatarUrl || '',
  });
  const [profileUser, setProfileUser] = useState(currentUser);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let cancelled = false;
    customerService
      .getProfile()
      .then((res) => {
        if (cancelled || !res?.user) return;
        setProfileUser(res.user);
        setForm({
          fullName: res.user.fullName || '',
          email: res.user.email || '',
          phone: res.user.phone || '',
          avatarUrl: res.user.avatarUrl || '',
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setFeedback({ type: 'error', text: err.message || 'Failed to load profile details.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const validate = () => {
    const nextErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = form.phone.replace(/\D/g, '');

    if (!form.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    } else if (form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      nextErrors.phone = 'Enter a valid phone number (10-15 digits).';
    }

    const trimmedAvatar = form.avatarUrl.trim();
    if (
      trimmedAvatar &&
      !/^https?:\/\/\S+$/i.test(trimmedAvatar) &&
      !/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmedAvatar)
    ) {
      nextErrors.avatarUrl = 'Enter a valid http(s) image URL or upload an image file.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, avatarUrl: 'Please choose an image file (PNG, JPG, or WebP).' }));
      return;
    }

    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setForm((prev) => ({ ...prev, avatarUrl: dataUrl }));
      setErrors((prev) => ({ ...prev, avatarUrl: undefined }));
      setFeedback(null);
    } catch (err) {
      setErrors((prev) => ({ ...prev, avatarUrl: err.message }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    if (!validate()) return;

    setSaving(true);
    try {
      const res = await customerService.updateProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        avatarUrl: form.avatarUrl.trim(),
      });
      setProfileUser(res.user);
      setForm({
        fullName: res.user.fullName,
        email: res.user.email,
        phone: res.user.phone,
        avatarUrl: res.user.avatarUrl || '',
      });
      updateUserSession(res.user, res.token);
      setErrors({});
      setFeedback({ type: 'success', text: res.message || 'Profile updated successfully.' });
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      }
      setFeedback({ type: 'error', text: err.message || 'Unable to update your profile.' });
    } finally {
      setSaving(false);
    }
  };

  const displayUser = profileUser || currentUser;

  return (
    <div className="customer-page-content">
      <div className="admin-page-head">
        <div>
          <span className="admin-page-eyebrow">Customer Portal · Account</span>
          <h1 className="admin-page-title">
            My <span className="text-crimson">Profile</span>
          </h1>
          <p className="admin-page-subtitle">
            View and update your personal contact details and TravelEase traveler identity.
          </p>
        </div>
      </div>

      <AdminFeedback feedback={feedback} onDismiss={() => setFeedback(null)} />

      {loading ? (
        <AdminLoadingState label="Loading your profile..." />
      ) : (
        <div className="customer-profile-grid">
          <aside className="admin-panel customer-profile-card">
            {form.avatarUrl ? (
              <img
                src={form.avatarUrl}
                alt={form.fullName || displayUser?.fullName}
                className="customer-profile-avatar-lg"
              />
            ) : (
              <div className="customer-profile-initials-lg" aria-hidden="true">
                {getInitials(form.fullName || displayUser?.fullName)}
              </div>
            )}

            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {displayUser?.fullName || 'Traveler'}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                {displayUser?.email}
              </p>
            </div>

            <span className="admin-console-pill">
              <ShieldCheck size={13} /> {displayUser?.role || 'customer'} account
            </span>

            <div className="customer-profile-meta-list">
              <div className="admin-detail-box">
                <span className="admin-detail-label">Account ID</span>
                <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <User size={14} color="#E50914" /> {displayUser?.id}
                </span>
              </div>

              <div className="admin-detail-box">
                <span className="admin-detail-label">Email</span>
                <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Mail size={14} color="#E50914" /> {displayUser?.email}
                </span>
              </div>

              <div className="admin-detail-box">
                <span className="admin-detail-label">Phone</span>
                <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Phone size={14} color="#E50914" /> {displayUser?.phone}
                </span>
              </div>

              <div className="admin-detail-box">
                <span className="admin-detail-label">Member Since</span>
                <span className="admin-detail-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={14} color="#E50914" />{' '}
                  {displayUser?.createdAt
                    ? new Date(displayUser.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : 'N/A'}
                </span>
              </div>
            </div>
          </aside>

          <form className="admin-panel" onSubmit={handleSubmit} noValidate>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.35rem' }}>
              Edit Personal <span className="text-crimson">Information</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.35rem' }}>
              Changes made here automatically update your account session and pre-fill future tour bookings.
            </p>

            <div className="admin-form-grid">
              <div className="admin-field admin-form-full">
                <label htmlFor="profile-fullname" className="admin-label">
                  Full Name *
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  className="admin-input"
                  value={form.fullName}
                  onChange={(e) => setForm((prev) => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Enter your full name"
                  autoComplete="name"
                />
                {errors.fullName && <span className="admin-field-error">{errors.fullName}</span>}
              </div>

              <div className="admin-field">
                <label htmlFor="profile-email" className="admin-label">
                  Email Address *
                </label>
                <input
                  id="profile-email"
                  type="email"
                  className="admin-input"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {errors.email && <span className="admin-field-error">{errors.email}</span>}
              </div>

              <div className="admin-field">
                <label htmlFor="profile-phone" className="admin-label">
                  Phone Number *
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  className="admin-input"
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                />
                {errors.phone && <span className="admin-field-error">{errors.phone}</span>}
              </div>

              <div className="admin-field admin-form-full">
                <label htmlFor="profile-avatar-url" className="admin-label">
                  Profile Picture (URL or Upload)
                </label>
                <input
                  id="profile-avatar-url"
                  type="url"
                  className="admin-input"
                  value={form.avatarUrl.startsWith('data:image/') ? '' : form.avatarUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, avatarUrl: e.target.value }))}
                  placeholder="https://example.com/avatar.jpg (or upload an image below)"
                />
                <div className="customer-avatar-upload-row" style={{ marginTop: 6 }}>
                  <label className="admin-btn-sm" style={{ cursor: 'pointer' }}>
                    <ImagePlus size={14} /> Upload Image
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="customer-file-input-hidden"
                      onChange={handleAvatarUpload}
                    />
                  </label>

                  {form.avatarUrl && (
                    <button
                      type="button"
                      className="admin-btn-sm is-danger"
                      onClick={() => setForm((prev) => ({ ...prev, avatarUrl: '' }))}
                    >
                      <Trash2 size={14} /> Remove Picture
                    </button>
                  )}

                  <span className="admin-field-hint">
                    Optional. Uploaded photos are automatically resized for fast loading.
                  </span>
                </div>
                {errors.avatarUrl && <span className="admin-field-error">{errors.avatarUrl}</span>}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.75rem',
                marginTop: '1.5rem',
                paddingTop: '1.25rem',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <button type="submit" className="admin-btn-primary" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
